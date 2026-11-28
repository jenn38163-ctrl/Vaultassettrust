
# Sovereign Trust OS: Operational Runbooks (RC-2)

This document contains standard operating procedures (SOPs) for the Sovereign Trust OS platform.

## RB-001: Disaster Recovery (DR) - Firestore Restoration
**Scenario**: Data corruption or accidental deletion in production Firestore.
**Trigger**: Integrity checksum mismatch in `BackupService` logs.
**Steps**:
1. Suspend all active treasury transfers: `POST /api/v1/compliance/pause-transfers`.
2. Locate the latest verified encrypted backup in `/backups/full-backup-*.enc`.
3. Verify the checksum: `sha256sum <filename>`.
4. Run the restoration script: `npm run restore -- --file <filename>`.
5. Verify data consistency via `ComplianceHub` audit trail.

## RB-002: Circuit Breaker Remediation
**Scenario**: External dependency (e.g., Stripe, Increase) is in `OPEN` state.
**Trigger**: `Infrastructure` dashboard shows `OPEN` for a service.
**Steps**:
1. Check external service status pages.
2. If the service is back online, wait for the `HALF_OPEN` state (automatic after 30-60s).
3. Monitor the first few requests for success.
4. If failures persist, trigger a manual service rotation or fallback provider config.

## RB-003: High-Severity Audit Alert
**Scenario**: `CRITICAL` severity log detected in audit trail.
**Trigger**: Real-time notification or `ComplianceHub` monitor.
**Steps**:
1. Extract the `Correlation ID` from the log.
2. Search all logs for that `Correlation ID` to see the full request lifecycle.
3. Identify the `Actor` (User ID or Service Key).
4. Revoke the actor's sessions/keys if malicious activity is suspected.
5. Export the audit slice for legal/compliance review.

## RB-004: Data Retention Cleanup
**Scenario**: Storage optimization or compliance requirements for data purging.
**Trigger**: Quarterly maintenance or storage alert.
**Steps**:
1. Review current storage metrics in `Infrastructure` hub.
2. Execute cleanup for logs older than 90 days: `POST /api/v1/compliance/cleanup { "olderThanDays": 90 }`.
3. Verify that archival backups were successfully generated prior to cleanup.

## RB-005: Security Incident Response (SIR)
**Scenario**: Detected unauthorized secret access or high-frequency brute force.
**Trigger**: `SecurityCenter` identity guard alert or `RateLimiter` 429 flood logs.
**Steps**:
1. Identify the source IP or Actor ID.
2. If an IP is malicious, add to the firewall blacklist (or purge from whitelist).
3. Trigger an immediate rotation of affected secrets: `POST /api/v1/security/rotate-keys { "service": "<affected_service>" }`.
4. Initiate a full platform scan to ensure no persistence was established: `GET /api/v1/security/scan-results`.
5. Review the `Live Audit Trail` for data exfiltration patterns.
