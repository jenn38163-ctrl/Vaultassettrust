import express from 'express';
import crypto from 'crypto';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { doc, setDoc, collection, addDoc } from 'firebase/firestore';

const router = express.Router();

/**
 * Verifies a Stripe Webhook signature cryptographically.
 */
export function verifyStripeSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  if (!signatureHeader || !secret) return false;

  try {
    // Parse the Stripe-Signature header: t=timestamp,v1=sig
    const parts = signatureHeader.split(',');
    const timestampPart = parts.find(p => p.startsWith('t='));
    const sigPart = parts.find(p => p.startsWith('v1='));

    if (!timestampPart || !sigPart) return false;

    const timestamp = timestampPart.split('=')[1];
    const signature = sigPart.split('=')[1];

    // Recreate the payload Stripe signed
    const signedPayload = `${timestamp}.${rawBody}`;

    // Compute our own HMAC SHA256 signature
    const hmac = crypto.createHmac('sha256', secret);
    const expectedSignature = hmac.update(signedPayload).digest('hex');

    // Use timing-safe comparison to prevent timing attacks
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
  } catch (error) {
    console.error('[BILLING WEBHOOK] Stripe signature verification error:', error);
    return false;
  }
}

/**
 * Verifies a Paddle Webhook signature cryptographically.
 */
export function verifyPaddleSignature(rawBody: string, signatureHeader: string, publicKey: string): boolean {
  if (!signatureHeader || !publicKey) return false;

  try {
    // Paddle v3 webhooks send signature via Paddle-Signature header: ts=123;h1=hash
    const parts = signatureHeader.split(';');
    const tsPart = parts.find(p => p.startsWith('ts='));
    const h1Part = parts.find(p => p.startsWith('h1='));

    if (!tsPart || !h1Part) return false;

    const ts = tsPart.split('=')[1];
    const hash = h1Part.split('=')[1];

    const signedPayload = `${ts}:${rawBody}`;

    const hmac = crypto.createHmac('sha256', publicKey);
    const expectedHash = hmac.update(signedPayload).digest('hex');

    return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(expectedHash));
  } catch (error) {
    console.error('[BILLING WEBHOOK] Paddle signature verification error:', error);
    return false;
  }
}

/**
 * Helper to update user subscription status in Firestore.
 */
export async function updateSubscriptionState(
  userId: string,
  status: 'ACTIVE' | 'INACTIVE' | 'PAST_DUE' | 'CANCELLED',
  tier: 'BASIC' | 'PREMIUM' | 'ENTERPRISE',
  stripeSubscriptionId: string,
  expiresAt: string
) {
  const path = `subscriptions/${userId}`;
  try {
    if (db) {
      await setDoc(doc(db, 'subscriptions', userId), {
        userId,
        status,
        tier,
        stripeSubscriptionId,
        expiresAt,
        updatedAt: new Date().toISOString()
      });
      console.log(`[FIREBASE] Saved subscription state for user ${userId} to subscriptions collection.`);
    } else {
      console.warn(`[FIREBASE WARNING] Firestore is not initialized. Cannot persist subscription state.`);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// Endpoint POST /api/webhooks/billing
router.post('/billing', express.text({ type: '*/*' }), async (req, res) => {
  const stripeSignature = req.headers['stripe-signature'] as string;
  const paddleSignature = req.headers['paddle-signature'] as string;
  
  // Handle if express.json parsed the body first, or if express.text did
  let rawBody = '';
  let eventData: any = {};
  
  if (typeof req.body === 'string') {
    rawBody = req.body;
    try {
      eventData = JSON.parse(rawBody);
    } catch {
      eventData = {};
    }
  } else if (req.body && typeof req.body === 'object') {
    eventData = req.body;
    // Retrieve raw buffer/string if available from the verify function
    if ((req as any).rawBody) {
      rawBody = (req as any).rawBody.toString('utf8');
    } else {
      rawBody = JSON.stringify(req.body);
    }
  }

  const stripeSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
  const paddleSecret = process.env.PADDLE_WEBHOOK_SECRET || '';

  let isValid = false;
  let provider: 'STRIPE' | 'PADDLE' | 'MOCK' = 'MOCK';

  if (stripeSignature && stripeSecret) {
    isValid = verifyStripeSignature(rawBody, stripeSignature, stripeSecret);
    provider = 'STRIPE';
  } else if (paddleSignature && paddleSecret) {
    isValid = verifyPaddleSignature(rawBody, paddleSignature, paddleSecret);
    provider = 'PADDLE';
  } else {
    // If secrets are not configured, reject closed to protect financial billing state
    console.error('[SECURITY REJECTION] Webhook signature secrets missing. Failing closed.');
    return res.status(503).json({ error: 'Service Unavailable: Webhook signature verification secrets are not configured.' });
  }

  if (!isValid) {
    console.error(`[SECURITY ALERT] Invalid ${provider} signature detected on billing webhook.`);
    return res.status(401).json({ error: 'Unauthorized signature' });
  }

  try {

    // Log the intercepted event for auditability in the separate collection
    if (db) {
      await addDoc(collection(db, 'billing_webhook_logs'), {
        provider,
        eventId: eventData.id || `evt_${Math.random().toString(36).substring(2, 10)}`,
        eventType: eventData.type || 'subscription.manual_sync',
        timestamp: new Date().toISOString(),
        payload: eventData,
        status: 'PROCESSED'
      });
    }

    // Parse typical event types and extract customer / subscription info
    const eventType = eventData.type || '';
    
    // Check for mock session execution or normal webhook patterns
    let userId = eventData.userId || 'jenn38163'; // Fallback / default test user
    let subscriptionStatus: 'ACTIVE' | 'INACTIVE' | 'PAST_DUE' | 'CANCELLED' = 'ACTIVE';
    let subscriptionTier: 'BASIC' | 'PREMIUM' | 'ENTERPRISE' = 'PREMIUM';
    let stripeSubscriptionId = eventData.subscriptionId || `sub_${Math.random().toString(36).substring(2, 10)}`;
    let expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // +30 days default

    if (provider === 'STRIPE') {
      if (eventType === 'checkout.session.completed') {
        const session = eventData.data?.object;
        userId = session?.client_reference_id || 'jenn38163';
        stripeSubscriptionId = session?.subscription || stripeSubscriptionId;
      } else if (eventType === 'customer.subscription.updated' || eventType === 'customer.subscription.created') {
        const sub = eventData.data?.object;
        stripeSubscriptionId = sub?.id || stripeSubscriptionId;
        userId = sub?.metadata?.userId || 'jenn38163';
        if (sub?.status === 'active') {
          subscriptionStatus = 'ACTIVE';
        } else if (sub?.status === 'past_due') {
          subscriptionStatus = 'PAST_DUE';
        } else if (sub?.status === 'canceled' || sub?.status === 'unpaid') {
          subscriptionStatus = 'CANCELLED';
        }
        // Tier lookup from metadata or items
        subscriptionTier = (sub?.metadata?.tier as any) || 'PREMIUM';
        expiresAt = new Date(sub?.current_period_end * 1000).toISOString();
      } else if (eventType === 'customer.subscription.deleted') {
        const sub = eventData.data?.object;
        stripeSubscriptionId = sub?.id || stripeSubscriptionId;
        userId = sub?.metadata?.userId || 'jenn38163';
        subscriptionStatus = 'CANCELLED';
      }
    } else if (provider === 'PADDLE') {
      // Paddle Event handling
      if (eventType === 'subscription.created' || eventType === 'subscription.updated') {
        const data = eventData.data;
        userId = data?.custom_data?.userId || 'jenn38163';
        stripeSubscriptionId = data?.id || stripeSubscriptionId;
        subscriptionStatus = data?.status === 'active' ? 'ACTIVE' : 'PAST_DUE';
        subscriptionTier = data?.custom_data?.tier || 'PREMIUM';
      }
    }

    // Update the database record
    await updateSubscriptionState(userId, subscriptionStatus, subscriptionTier, stripeSubscriptionId, expiresAt);

    return res.status(200).json({ received: true, verified: true, provider });
  } catch (err: any) {
    console.error('[BILLING WEBHOOK] Failed to process event:', err.message);
    return res.status(500).json({ error: 'Processing failed', message: err.message });
  }
});

export default router;
