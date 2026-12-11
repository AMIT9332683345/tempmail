const assert = require('assert');
const crypto = require('crypto');

const { detectOtp } = require('../src/services/otpDetector');
const {
  generateRandomEmail,
  generateAccessToken,
  hashToken,
} = require('../src/services/emailGenerator');
const { env } = require('../src/config/env');
const { verifyWebhookSignature } = require('../src/services/webhookVerifier');

function runUnitTests() {
  console.log('Running TempBox backend unit tests...');

  // 1. OTP Detection tests
  assert.strictEqual(
    detectOtp({
      subject: 'Your verification code is 482910',
      textBody: 'Use 482910 to sign in. Call +1-800-555-0199 if you have issues. Date: 2026-12-11.',
    }),
    '482910',
    'Should detect 6-digit OTP in subject and ignore phone/date'
  );

  assert.strictEqual(
    detectOtp({
      subject: 'Confirm your account',
      textBody: 'Hello! Your one-time passcode is 7391. Valid for 10 minutes.',
    }),
    '7391',
    'Should detect 4-digit OTP with keyword context'
  );

  assert.strictEqual(
    detectOtp({
      subject: 'Security Alert',
      textBody: 'Enter the 6-digit login code: 914-205 to complete sign-in.',
    }),
    '914205',
    'Should detect hyphenated 6-digit OTP and normalize it'
  );

  assert.strictEqual(
    detectOtp({
      subject: 'Invoice #882194 from Acme Corp',
      textBody: 'Total amount: $1499.00. Call (415) 555-0142 on 12/11/2026. Copyright 2026.',
    }),
    null,
    'Should NOT treat invoice/phone/date/year as OTP'
  );

  assert.strictEqual(
    detectOtp({
      subject: 'Your 8-digit backup PIN',
      textBody: 'Your authentication code is 84920173.',
    }),
    '84920173',
    'Should detect 8-digit OTP'
  );

  // 2. Email & token generation tests
  const emailA = generateRandomEmail('mail.tempbox.dev');
  const emailB = generateRandomEmail('mail.tempbox.dev');
  assert.ok(emailA.endsWith('@mail.tempbox.dev'), 'Email should use configured domain');
  assert.notStrictEqual(emailA, emailB, 'Generated emails should be unique');

  const token = generateAccessToken();
  assert.strictEqual(token.length, 64, 'Token should be 64 hex chars (256-bit)');
  assert.strictEqual(hashToken(token).length, 64, 'SHA-256 hash should be 64 hex chars');
  assert.notStrictEqual(hashToken(token), token, 'Hash must not equal raw token');

  // 3. Webhook signature verification tests
  const signingKey = crypto.randomBytes(32);
  env.emailWebhookSecret = `whsec_${signingKey.toString('base64')}`;
  const ts = String(Math.floor(Date.now() / 1000));
  const svixId = 'msg_test_123';
  const rawBody = JSON.stringify({ type: 'email.received' });
  const validSig = crypto.createHmac('sha256', signingKey).update(`${svixId}.${ts}.${rawBody}`).digest('base64');

  const validRes = verifyWebhookSignature({
    body: { type: 'email.received' },
    rawBody,
    headers: { 'svix-id': svixId, 'svix-timestamp': ts, 'svix-signature': `v1,${validSig}` },
  });
  assert.strictEqual(validRes.valid, true, 'Valid Resend/Svix signature should pass');

  const invalidRes = verifyWebhookSignature({ body: { type: 'email.received' }, rawBody, headers: {
    'svix-id': svixId, 'svix-timestamp': ts, 'svix-signature': `v1,${Buffer.alloc(32).toString('base64')}`,
  } });
  assert.strictEqual(invalidRes.valid, false, 'Tampered Resend/Svix signature should fail');

  const staleRes = verifyWebhookSignature({
    rawBody,
    headers: {
      'svix-id': svixId,
      'svix-timestamp': String(Math.floor(Date.now() / 1000) - 301),
      'svix-signature': `v1,${validSig}`,
    },
  });
  assert.strictEqual(staleRes.valid, false, 'Stale Resend/Svix signature should fail');

  console.log('All unit tests passed!');
}

runUnitTests();
