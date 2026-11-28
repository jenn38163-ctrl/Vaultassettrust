import { db } from '../lib/firebase';
import { collection, getDocs, query } from 'firebase/firestore';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export const runAutomatedBackup = async () => {
  console.log('[BACKUP] Starting comprehensive automated backup...');
  try {
    const collectionsToBackup = [
      'trusts',
      'assets',
      'treasury_accounts',
      'treasury_transfers',
      'approval_requests',
      'audit_logs',
      'security_audit_logs'
    ];

    const backupPayload: Record<string, any> = {
      version: '2.0',
      timestamp: new Date().toISOString(),
      data: {}
    };

    for (const collName of collectionsToBackup) {
      const snap = await getDocs(query(collection(db, collName)));
      backupPayload.data[collName] = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
    
    const jsonData = JSON.stringify(backupPayload);
    
    // Encrypting the JSON blob
    const algorithm = 'aes-256-cbc';
    const key = crypto.randomBytes(32); 
    const iv = crypto.randomBytes(16);
    
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    let encrypted = cipher.update(jsonData, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const backupData = {
        iv: iv.toString('hex'),
        key: key.toString('hex'), // In reality, use KMS or Environment Secret
        encryptedData: encrypted,
        checksum: crypto.createHash('sha256').update(encrypted).digest('hex')
    };

    const backupDir = path.join(process.cwd(), 'backups');
    if (!fs.existsSync(backupDir)){
        fs.mkdirSync(backupDir);
    }
    
    const filename = `full-backup-${Date.now()}.enc`;
    fs.writeFileSync(path.join(backupDir, filename), JSON.stringify(backupData));
    
    console.log(`[BACKUP] Comprehensive backup completed: ${filename} (${collectionsToBackup.length} collections)`);
  } catch (error) {
    console.error('[BACKUP ERROR]:', error);
  }
};
