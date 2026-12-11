const crypto = require('crypto');
const { env } = require('../config/env');

const MAX_TIMESTAMP_AGE_SECONDS = 5 * 60;

function safeCompareHex(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Validates Resend's Svix signature over the exact raw JSON request body.
 */
function verifyWebhookSignature(req) {
  const secret = env.emailWebhookSecret;
  if (!secret) {
    return {
      valid: false,
      reason: 'EMAIL_WEBHOOK_SECRET is not configured on the server.',
    };
  }

  const id = req.headers['svix-id'];
  const timestamp = req.headers['svix-timestamp'];
  const signatureHeader = req.headers['svix-signature'];
  if (!id || !timestamp || !signatureHeader || typeof req.rawBody !== 'string') {
    return { valid: false, reason: 'Missing Svix signature headers or raw request body.' };
  }

  const timestampSeconds = Number(timestamp);
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(timestampSeconds) || Math.abs(nowSeconds - timestampSeconds) > MAX_TIMESTAMP_AGE_SECONDS) {
    return { valid: false, reason: 'Webhook timestamp is expired or invalid.' };
  }

  let key;
  try {
    const encodedSecret = secret.replace(/^whsec_/, '');
    key = Buffer.from(encodedSecret, 'base64');
    if (key.length === 0) throw new Error('Empty signing key');
  } catch (_err) {
    return { valid: false, reason: 'EMAIL_WEBHOOK_SECRET is not a valid Svix signing secret.' };
  }

  const expected = crypto.createHmac('sha256', key).update(`${id}.${timestamp}.${req.rawBody}`).digest('base64');
  const signatures = String(signatureHeader).split(/\s+/).flatMap((entry) => {
    const match = entry.match(/^v1,([^,]+)$/);
    return match ? [match[1]] : [];
  });
  const expectedBuffer = Buffer.from(expected, 'base64');
  const valid = signatures.some((signature) => {
    const suppliedBuffer = Buffer.from(signature, 'base64');
    return suppliedBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(suppliedBuffer, expectedBuffer);
  });

  return valid ? { valid: true, provider: 'resend' } : { valid: false, reason: 'Invalid Svix webhook signature.' };
}

module.exports = { verifyWebhookSignature };
