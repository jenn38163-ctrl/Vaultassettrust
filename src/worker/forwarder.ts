import { Queue, Worker, Job } from 'bullmq';
import axios from 'axios';
import IORedis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export interface WebhookForwardJobData {
  eventId: string;
  eventType: string;
  payload: any;
  targetUrl: string;
  attemptCount?: number;
}

export interface DLQJobData extends WebhookForwardJobData {
  failedReason: string;
  failedAt: string;
  totalAttempts: number;
}

let connection: IORedis | null = null;
let isRedisReady = false;

try {
  connection = new IORedis(REDIS_URL, {
    maxRetriesPerRequest: null,
    enableOfflineQueue: false,
    connectTimeout: 2000 // 2 seconds timeout to fail fast
  });
  connection.on('error', () => {
    isRedisReady = false;
  });
  connection.on('connect', () => {
    isRedisReady = true;
  });
  connection.on('ready', () => {
    isRedisReady = true;
  });
  connection.on('close', () => {
    isRedisReady = false;
  });
} catch {
  connection = null;
}

export function isQueueActive(): boolean {
  return isRedisReady && forwardQueue !== null && dlqQueue !== null;
}

export const QUEUE_NAME = 'zendit-forward-queue';
export const DLQ_QUEUE_NAME = 'zendit-forward-dlq';

export let forwardQueue: Queue<WebhookForwardJobData> | null = null;
export let dlqQueue: Queue<DLQJobData> | null = null;

if (connection) {
  try {
    forwardQueue = new Queue<WebhookForwardJobData>(QUEUE_NAME, {
      connection,
      defaultJobOptions: {
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 2000
        },
        removeOnComplete: true,
        removeOnFail: false
      }
    });

    dlqQueue = new Queue<DLQJobData>(DLQ_QUEUE_NAME, {
      connection,
      defaultJobOptions: {
        removeOnComplete: false,
        removeOnFail: false
      }
    });
  } catch (err: any) {
    console.warn('[BullMQ Queue] Failed to initialize queues:', err.message);
  }
}

export function initForwardWorker(
  onForwardSuccess?: (eventId: string) => Promise<void>,
  onForwardFailed?: (eventId: string, error: string, isFinalFailure: boolean) => Promise<void>
) {
  if (!connection) {
    console.warn('[BullMQ Worker] Redis unavailable. Background worker disabled.');
    return null;
  }

  try {
    const worker = new Worker<WebhookForwardJobData>(
      QUEUE_NAME,
      async (job: Job<WebhookForwardJobData>) => {
        const { eventId, eventType, payload, targetUrl } = job.data;
        console.log(`[Queue Worker] Forwarding event ${eventId} (${eventType}) to ${targetUrl} (Attempt ${job.attemptsMade + 1}/${job.opts.attempts || 5})`);

        const response = await axios.post(
          targetUrl,
          {
            event: eventType,
            eventId,
            payload,
            receivedAt: new Date().toISOString()
          },
          { timeout: 5000 }
        );

        if (response.status >= 200 && response.status < 300) {
          if (onForwardSuccess) {
            await onForwardSuccess(eventId);
          }
          return { status: 'forwarded', statusCode: response.status };
        } else {
          throw new Error(`Target responded with status ${response.status}`);
        }
      },
      { connection }
    );

    worker.on('failed', async (job, err) => {
      if (!job) return;
      const maxAttempts = job.opts.attempts || 5;
      const isFinalFailure = job.attemptsMade >= maxAttempts;

      console.error(`[Queue Worker] Job ${job.id} (eventId: ${job.data.eventId}) failed attempt ${job.attemptsMade}/${maxAttempts}: ${err.message}`);

      if (isFinalFailure) {
        console.warn(`[DLQ Manager] Job ${job.id} (eventId: ${job.data.eventId}) exhausted all ${maxAttempts} retries. Moving to DLQ (${DLQ_QUEUE_NAME}).`);
        if (dlqQueue) {
          try {
            await dlqQueue.add('dead-letter-event', {
              ...job.data,
              failedReason: err.message,
              failedAt: new Date().toISOString(),
              totalAttempts: job.attemptsMade
            });
          } catch (dlqErr: any) {
            console.error('[DLQ Manager] Failed to enqueue to DLQ:', dlqErr.message);
          }
        }
      }

      if (onForwardFailed && job.data.eventId) {
        onForwardFailed(job.data.eventId, err.message, isFinalFailure).catch(() => {});
      }
    });

    worker.on('completed', (job) => {
      console.log(`[Queue Worker] Job ${job.id} completed successfully.`);
    });

    return worker;
  } catch (err: any) {
    console.warn('[BullMQ Worker] Failed to start worker:', err.message);
    return null;
  }
}

