# VATM P0-A31 — Clean-source reacquisition, provenance & quarantine protocol

**Disposition:** Prepared protocol only. No source package was reacquired, inspected, modified, or executed during preparation of this artifact.

## Objective
Establish a controlled, reproducible starting point for clean VATM reconstruction while keeping legacy, sanitized, and reconstruction copies distinct. This protocol does not establish that any artifact is safe or authentic.

## Intake controls
1. Obtain the source through a user-authorized repository, upload, or export. Record the origin and acquisition method.
2. Preserve the received artifact as read-only evidence. Do not overwrite or extract over any prior baseline.
3. Record filename, byte size, acquisition timestamp, source URI/repository and commit (if applicable), SHA-256, operator, and evidence location.
4. Verify archive structure and reject path traversal, absolute paths, symlinks escaping the extraction root, duplicate paths, unexpected executable payloads, and archive bombs.
5. Extract only into an isolated quarantine directory with no secrets, production credentials, network access, or deployment permissions.
6. Inventory files and compare with any supplied inventory. Discrepancies become evidence items, not automatic assumptions of compromise.
7. Scan for secrets, malware indicators, risky scripts, dependency manifests, binary artifacts, and configuration. Do not use discovered secrets; redact values and recommend revocation/rotation through separate authorized processes.
8. Identify source baseline, sanitized baseline, reconstruction working copy, and output/evidence directories distinctly.
9. Establish a working-copy manifest with hashes and source-to-copy lineage. Make changes only in the designated clean working copy.
10. Record tool versions, scan scope, exclusions, findings, and limitations. A scan with no findings is not proof of safety.

## Directory separation proposal
- `evidence/received/` — original received artifact and acquisition notes; immutable/read-only.
- `quarantine/` — isolated extraction and triage; disposable and never deployable.
- `inventory/` — inventories, discrepancy reports, scan findings, and hash manifests.
- `clean-working/` — explicitly authorized clean reconstruction working copy.
- `outputs/` — reviewed build/test artifacts only; not production artifacts by default.

## Intake acceptance checklist
- [ ] Origin and acquisition method documented
- [ ] Original artifact retained read-only
- [ ] SHA-256 recorded and rechecked
- [ ] Archive safety review completed
- [ ] Extraction occurred in quarantine
- [ ] File inventory generated and reconciled
- [ ] Secret scan completed with values redacted
- [ ] Dependency and script review queued
- [ ] Baseline lineage established
- [ ] Clean working copy explicitly designated
- [ ] Network/credentials/deployment access absent during triage
- [ ] Findings and exclusions documented

## Quarantine findings
Use separate entries for: observed evidence, inferred risk, recommended action, owner, status, and verification evidence. Do not treat a suspicious pattern as proof of active exploitation or deployment.

## Source implementation gate
Source remediation may begin only after the exact artifact is accessible, its provenance and quarantine review are recorded, and a clean working copy is designated. Review exact files and dependencies before changes. Use synthetic data and isolated tests. Preserve original/frozen baselines.

## Release gate
No release claim without reproducible build/test evidence, review of changes, environment-specific verification, independent assessment, and explicit authorization. This protocol itself is not an audit, certification, or proof of implementation.
