import { verifyZenditSignature } from '../src/lib/signature';
import crypto from 'crypto';

function runTests() {
  console.log('--- Running Zendit Signature Verification Unit Tests ---');
  const secret = 'whsec_test_secret_key_12345';
  const payload = JSON.stringify({ id: 'evt_test_001', type: 'payment.succeeded', amount: 2500 });

  // Test 1: Valid Hex Signature
  const hexSig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const res1 = verifyZenditSignature(payload, hexSig, secret);
  if (res1.isValid && res1.digestType === 'hex') {
    console.log('✓ PASS: Valid Hex signature verification passed.');
  } else {
    console.error('✗ FAIL: Valid Hex signature verification failed:', res1);
    process.exit(1);
  }

  // Test 2: Valid Base64 Signature
  const b64Sig = crypto.createHmac('sha256', secret).update(payload).digest('base64');
  const res2 = verifyZenditSignature(payload, b64Sig, secret);
  if (res2.isValid && res2.digestType === 'base64') {
    console.log('✓ PASS: Valid Base64 signature verification passed.');
  } else {
    console.error('✗ FAIL: Valid Base64 signature verification failed:', res2);
    process.exit(1);
  }

  // Test 3: Invalid Signature
  const res3 = verifyZenditSignature(payload, 'invalid_signature_hash', secret);
  if (!res3.isValid) {
    console.log('✓ PASS: Invalid signature correctly rejected.');
  } else {
    console.error('✗ FAIL: Invalid signature was unexpectedly accepted.');
    process.exit(1);
  }

  // Test 4: Missing Secret
  const res4 = verifyZenditSignature(payload, hexSig, undefined);
  if (!res4.isValid && res4.error?.includes('Missing ZENDIT_WEBHOOK_SECRET')) {
    console.log('✓ PASS: Missing secret correctly handled.');
  } else {
    console.error('✗ FAIL: Missing secret error handling failed.');
    process.exit(1);
  }

  console.log('All Zendit signature unit tests completed successfully!');
}

runTests();
