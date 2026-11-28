
import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  where,
  limit,
  logger
} from '../services/FirestoreService';
import { getResilienceStatus } from '../services/ResilienceService';

export function registerSprint5Routes(app: Express, db: Firestore | null) {
  
  // --- AUDIT & COMPLIANCE ---
  
  app.get('/api/v1/compliance/audit-logs', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      
      const q = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'), limit(100));
      const snap = await getDocs(q);
      res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch audit logs' });
    }
  });

  app.get('/api/v1/compliance/export-audit', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      
      const q = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'), limit(1000));
      const snap = await getDocs(q);
      const logs = snap.docs.map(d => d.data());
      
      const header = 'Timestamp,Severity,Service,Message,Actor,CorrelationId\n';
      const rows = logs.map(log => 
        `"${log.timestamp}","${log.severity}","${log.service}","${log.message?.replace(/"/g, '""')}","${log.actor || ''}","${log.correlationId || ''}"`
      ).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=audit_export.csv');
      res.send(header + rows);
      
      logger.info("Audit logs exported", { count: logs.length });
    } catch (error) {
      res.status(500).json({ error: 'Failed to export audit logs' });
    }
  });

  // --- OBSERVABILITY / METRICS (Simulated) ---
  
  app.get('/api/v1/observability/metrics', async (req: Request, res: Response) => {
    // In a real app, this would integrate with Prometheus or Cloud Monitoring
    res.json({
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      requests_total: 15420, // Simulated
      error_rate: 0.02, // Simulated
      db_latency_avg_ms: 45, // Simulated
      active_connections: 12
    });
  });

  // --- RETENTION POLICY & AUTOMATED COLD STORAGE ARCHIVAL ---
  
  app.get('/api/v1/compliance/archival/status', async (req: Request, res: Response) => {
    try {
      const { auditArchivalService } = await import('../services/AuditArchivalService');
      const status = await auditArchivalService.getArchivalStatus(db);
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch audit archival status' });
    }
  });

  app.post('/api/v1/compliance/archival/run', async (req: Request, res: Response) => {
    try {
      const { auditArchivalService } = await import('../services/AuditArchivalService');
      const jobRun = await auditArchivalService.runArchivalJob(db, 'MANUAL_OVERRIDE');
      res.json({ success: true, jobRun });
    } catch (error) {
      res.status(500).json({ error: 'Failed to run audit archival job' });
    }
  });

  app.get('/api/v1/compliance/archival/cold-storage', async (req: Request, res: Response) => {
    try {
      const { auditArchivalService } = await import('../services/AuditArchivalService');
      const packages = auditArchivalService.listColdStoragePackages();
      res.json(packages);
    } catch (error) {
      res.status(500).json({ error: 'Failed to list cold storage packages' });
    }
  });

  app.post('/api/v1/compliance/archival/restore', async (req: Request, res: Response) => {
    try {
      const { archiveId } = req.body;
      if (!archiveId) return res.status(400).json({ error: 'archiveId required' });
      const { auditArchivalService } = await import('../services/AuditArchivalService');
      const result = auditArchivalService.restoreArchivePackage(archiveId);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: 'Failed to restore cold storage package' });
    }
  });

  app.post('/api/v1/compliance/archival/settings', async (req: Request, res: Response) => {
    try {
      const { auditArchivalService } = await import('../services/AuditArchivalService');
      const updated = auditArchivalService.updateSettings(req.body);
      res.json({ success: true, settings: updated });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update archival settings' });
    }
  });

  app.post('/api/v1/compliance/cleanup', async (req: Request, res: Response) => {
    try {
      const { olderThanDays } = req.body;
      const { auditArchivalService } = await import('../services/AuditArchivalService');
      if (olderThanDays) {
        auditArchivalService.updateSettings({ retentionThresholdDays: Number(olderThanDays) });
      }
      const jobRun = await auditArchivalService.runArchivalJob(db, 'MANUAL_OVERRIDE');
      res.json({ success: true, message: `Archival job completed for records older than ${olderThanDays || 90} days`, jobRun });
    } catch (error) {
      res.status(500).json({ error: 'Cleanup failed' });
    }
  });

  // --- RESILIENCE (Sprint 6) ---
  
  app.get('/api/v1/observability/resilience', (req: Request, res: Response) => {
    res.json(getResilienceStatus());
  });
}
