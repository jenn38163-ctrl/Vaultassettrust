import os
import json
import logging
import gnupg
from datetime import datetime

# =====================================================================
# SYSTEM CONFIGURATION
# =====================================================================
MANIFEST_DIR = "./incoming_manifests"
ARCHIVE_DIR = "./verified_manifests"
REJECT_DIR = "./rejected_manifests"
AUDIT_LOG_PATH = "./logs/audit_trail.log"
GPG_HOME = "~/.gnupg"

# Initialize Logging
os.makedirs(os.path.dirname(AUDIT_LOG_PATH), exist_ok=True)
logging.basicConfig(
    filename=AUDIT_LOG_PATH,
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] SYSTEM_AUDIT: %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)

# Initialize GPG wrapper
gpg = gnupg.GPG(gnupghome=os.path.expanduser(GPG_HOME))

def setup_environment():
    """Ensures all runtime directories exist securely."""
    for directory in [MANIFEST_DIR, ARCHIVE_DIR, REJECT_DIR]:
        os.makedirs(directory, exist_ok=True)

def verify_payload_signature(file_path):
    """Verifies the cryptographic integrity of an incoming manifest."""
    filename = os.path.basename(file_path)
    print(f"[*] Processing telemetry for: {filename}")

    with open(file_path, 'rb') as f:
        # Read the file data and pass it to the GPG verification engine
        verified = gpg.verify_file(f)
        
    if not verified:
        logging.error(f"CRITICAL FAULT: Manifest {filename} failed cryptographic verification.")
        # Isolate the corrupted/untrusted packet
        os.rename(file_path, os.path.join(REJECT_DIR, filename))
        print(f"[-] REJECTED: {filename} moved to isolation.")
        return False
    
    logging.info(f"SUCCESS: Manifest {filename} validated. Signer: {verified.username} | Status: VALID")
    
    # Safely archive the verified manifest
    os.rename(file_path, os.path.join(ARCHIVE_DIR, filename))
    print(f"[+] VERIFIED: {filename} processed and archived securely.")
    return True

def run_audit_cycle():
    """Scans the drop-directory for new manifests."""
    setup_environment()
    files = [os.path.join(MANIFEST_DIR, f) for f in os.listdir(MANIFEST_DIR) if f.endswith('.asc')]
    
    if not files:
        print("[*] Listening... No new manifests found in the incoming queue.")
        return

    for file in files:
        verify_payload_signature(file)

if __name__ == "__main__":
    print("=====================================================")
    print(" ZERO-TRUST MANIFEST VERIFICATION ENGINE RUNNING ")
    print("=====================================================")
    run_audit_cycle()
