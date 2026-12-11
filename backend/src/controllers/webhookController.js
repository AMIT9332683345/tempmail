const EmailAddress = require('../models/EmailAddress');
const Message = require('../models/Message');
const { verifyWebhookSignature } = require('../services/webhookVerifier');
const { detectOtp } = require('../services/otpDetector');
const { sanitizeEmailHtml } = require('../services/htmlSanitizer');
const { emitNewMessage } = require('../socket/socketManager');

function extractEmailAddresses(rawField) {
  if (!rawField) return [];
  const str = Array.isArray(rawField) ? rawField.join(',') : String(rawField);
  const matches = str.match(/[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
  if (!matches) return [];
  return [...new Set(matches.map((m) => m.toLowerCase().trim()))];
}

function parseReceivedDate(body) {
  const rawTs = body?.timestamp || body?.Date || body?.date;
  if (!rawTs) return new Date();
  if (typeof rawTs === 'number' || /^\d+$/.test(String(rawTs))) {
    const num = Number(rawTs);
    // Unix seconds vs milliseconds
    return new Date(num < 1e12 ? num * 1000 : num);
  }
  const parsed = new Date(rawTs);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * POST /api/webhooks/inbound
 * Receives real inbound emails from Mailgun (or compatible signed webhooks),
 * verifies signatures, extracts OTPs, sanitizes HTML, saves to MongoDB,
 * and pushes real-time updates via Socket.IO.
 */
async function handleInboundWebhook(req, res, next) {
  try {
    const verification = verifyWebhookSignature(req);
    if (!verification.valid) {
      return res.status(401).json({
        error: 'UnauthorizedWebhook',
        message: verification.reason || 'Webhook signature verification failed.',
      });
    }

    const body = req.body || {};

    // Extract candidate recipient addresses
    const recipientCandidates = [
      ...extractEmailAddresses(body.recipient),
      ...extractEmailAddresses(body.to),
      ...extractEmailAddresses(body.To),
      ...extractEmailAddresses(body['stripped-recipient']),
    ];
    const uniqueRecipients = [...new Set(recipientCandidates)];

    if (uniqueRecipients.length === 0) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'No valid recipient email address found in inbound payload.',
      });
    }

    // Find active, non-expired temporary inbox matching any recipient
    const activeInbox = await EmailAddress.findOne({
      email: { $in: uniqueRecipients },
      isActive: true,
      expiresAt: { $gt: new Date() },
    }).lean();

    if (!activeInbox) {
      // Return 200 so inbound provider does not retry delivery for expired/unknown aliases
      return res.status(200).json({
        status: 'ignored',
        message: 'No active temporary inbox found for recipient.',
      });
    }

    const sender = String(body.sender || body.from || body.From || 'Unknown Sender').trim().slice(0, 320);
    const subject = String(body.subject || body.Subject || '(No Subject)').trim().slice(0, 500);
    const textBody = String(body['body-plain'] || body['stripped-text'] || body.text || body.textBody || '');
    const rawHtml = String(body['body-html'] || body['stripped-html'] || body.html || body.htmlBody || '');
    const htmlBody = sanitizeEmailHtml(rawHtml);
    const receivedAt = parseReceivedDate(body);

    const otpCode = detectOtp({ subject, textBody, htmlBody });

    const savedMessage = await Message.create({
      emailAddress: activeInbox.email,
      sender,
      subject: subject || '(No Subject)',
      textBody,
      htmlBody,
      otpCode,
      receivedAt,
      expiresAt: activeInbox.expiresAt,
    });

    const payload = savedMessage.toObject();
    emitNewMessage(activeInbox.email, payload);

    return res.status(201).json({
      status: 'received',
      id: String(savedMessage._id),
      emailAddress: activeInbox.email,
      otpDetected: Boolean(otpCode),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { handleInboundWebhook };
