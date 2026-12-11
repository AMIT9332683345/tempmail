const crypto = require('crypto');
const { env } = require('../config/env');

const MAX_TIMESTAMP_AGE_SECONDS = 15 * 60; // 15 minutes replay window

function safeCompareHex(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Validates Mailgun webhook signatures:
 * Mailgun sends signature: { timestamp, token, signature } (JSON)
 * OR flat fields timestamp, token, signature (multipart/form-data or urlencoded).
 *
 * Also supports generic HMAC-SHA256 `x-webhook-signature` header for custom relays.
 */
function verifyWebhookSignature(req) {
  const secret = env.emailWebhookSecret;
  if (!secret) {
    return {
      valid: false,
      reason: 'EMAIL_WEBHOOK_SECRET is not configured on the server.',
    };
  }

  // 1. Check Mailgun signature object or flat fields
  const sigObj = req.body && typeof req.body.signature === 'object' ? req.body.signature : null;
  const timestamp = sigObj ? sigObj.timestamp : req.body?.timestamp;
  const token = sigObj ? sigObj.token : req.body?.token;
  const signature = sigObj ? sigObj.signature : req.body?.signature;

  if (timestamp && token && typeof signature === 'string') {
    const tsNum = Number(timestamp);
    const nowSec = Math.floor(Date.now() / 1000);
    if (!Number.isFinite(tsNum) || Math.abs(nowSec - tsNum) > MAX_TIMESTAMP_AGE_SECONDS) {
      return { valid: false, reason: 'Webhook timestamp is expired or invalid.' };
    }

    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${timestamp}${token}`)
      .digest('hex');

    if (safeCompareHex(expected, signature)) {
      return { valid: true, provider: 'mailgun' };
    }
    return { valid: false, reason: 'Invalid Mailgun webhook signature.' };
  }

  // 2. Fallback: Generic HMAC-SHA256 header (`x-webhook-signature`) over rawBody or JSON body
  const headerSig = req.headers['x-webhook-signature'];
  if (typeof headerSig === 'string' && headerSig.length > 0) {
    const payload = req.rawBody || JSON.stringify(req.body || {});
    const expected = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    if (safeCompareHex(expected, headerSig.replace(/^sha256=/i, ''))) {
      return { valid: true, provider: 'hmac-header' };
    }
    return { valid: false, reason: 'Invalid x-webhook-signature header.' };
  }

  return { valid: false, reason: 'Missing webhook signature credentials.' };
}

module.exports = { verifyWebhookSignature };
