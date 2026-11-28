# VATM — P0-A3 Firestore Collection Boundary Review Matrix

**Source:** recovered `Vault_Asset_Trust_Manager_Inventory.xlsx`, worksheet `Data Collections`.
**Scope:** collection references from inventory only; no fresh source inspection or runtime testing.
**Disposition:** HOLD / NOT CERTIFIED. This is a review queue, not proof of vulnerability or implemented controls.

| Priority | Collection | Reference count | Inventory evidence | Required next verification |
|---|---|---:|---|
| P0 | `approval_requests` | 3 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `assets` | 4 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `audit_logs` | 7 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `authorized_devices` | 8 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `billing_webhook_logs` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `biometric_audit_logs` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `card_transactions` | 5 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `client_accounts` | 4 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `clients` | 4 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `compliance_audit_logs` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `compliance_transfers` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `financial_transactions` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `fiserv_records` | 23 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `identity_audit_logs` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `intercepted_webhooks` | 3 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `login_attempts` | 4 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `loyverse_webhook_logs` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `manual_audit_logs` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `mdes_token_events` | 6 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `mdes_tokens` | 5 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `moov_transfers` | 3 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `paytm_ledger` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `pos_transactions` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `security_audit_logs` | 5 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `security_audit_reports` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `treasury_accounts` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `treasury_transfers` | 3 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `trusts` | 4 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `vault_ledgers` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `zendit_keys` | 4 | Firestore collection reference | Tenant/auth/schema audit required |
| P0 | `zendit_webhooks` | 8 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `access_attempts` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `anomalies` | 3 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `applinks_config` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `approval_policies` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `authorized_hardware_ids` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `cardpointe_records` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `cards` | 3 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `cloudflare_blocked_ips` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `digitalid_proofing` | 3 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `domain_disputes` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `fiserv_oauth_logs` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `geofencing_zones` | 3 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `healing_suggestions` | 4 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `issuersolutions_records` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `orders` | 5 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `outstanding_invoices` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `paytm_mandates` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `registrar_lookups` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `smarttap_classes` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `smarttap_issuers` | 3 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `smarttap_objects` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `vault_activity` | 2 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `vault_note_history` | 1 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `vouchers` | 3 | Firestore collection reference | Tenant/auth/schema audit required |
| P1 | `zendit_purchases` | 1 | Firestore collection reference | Tenant/auth/schema audit required |

## Required boundary checks for each collection

1. Confirm exact collection path and whether access is client, server, worker, webhook, or SDK-owned.
2. Establish tenant/entity/trust ownership and verify that tenant IDs are not trusted from client payloads.
3. Review Firestore rules for default-deny, actor membership, object ownership, role, field allowlists and query constraints.
4. Review read, create, update and delete separately; use append-only or correction semantics for ledger/audit data.
5. Verify pagination, export, cache and background-worker boundaries.
6. Add synthetic cross-tenant negative tests and role/action matrix tests.
7. Record source hash, test output, reviewer and evidence reference.

## Evidence limitation

Counts are workbook references, not actual read/write frequency, usage telemetry, exploitability or deployment status. The archive is not present in this working session; no collection was inspected directly here.