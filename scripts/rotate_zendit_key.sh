#!/usr/bin/env bash
set -euo pipefail

NEW_KEY="${1:-}"

if [ -z "$NEW_KEY" ]; then
  echo "Usage: ./scripts/rotate_zendit_key.sh <NEW_ZENDIT_API_KEY>"
  echo "Error: No new API key provided."
  exit 1
fi

echo "=========================================================="
echo "          ZENDIT API KEY ROTATION UTILITY                 "
echo "=========================================================="
echo ""
echo "Step 1: Updating local .env configuration..."
if [ -f .env ]; then
  # Replace or append ZENDIT_API_KEY in .env
  if grep -q "^ZENDIT_API_KEY=" .env; then
    sed -i "s/^ZENDIT_API_KEY=.*/ZENDIT_API_KEY=${NEW_KEY}/" .env
  else
    echo "ZENDIT_API_KEY=${NEW_KEY}" >> .env
  fi
  echo "✓ Updated .env successfully."
else
  echo "ZENDIT_API_KEY=${NEW_KEY}" > .env
  echo "✓ Created .env with new ZENDIT_API_KEY."
fi

echo ""
echo "Step 2: Security Verification Instructions"
echo "----------------------------------------------------------"
echo "1. Log into Zendit Console (https://dashboard.zendit.io) and revoke the old API key."
echo "2. Update your production cloud secrets manager (e.g. GCP Secret Manager, Vercel, Railway, Render)."
echo "3. Restart production application instances to load the new credentials."
echo "4. Run 'npm run lint' and test purchase requests using the new key."
echo "=========================================================="
