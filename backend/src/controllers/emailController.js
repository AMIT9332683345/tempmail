const EmailAddress = require('../models/EmailAddress');
const Message = require('../models/Message');
const { env } = require('../config/env');
const {
  generateRandomEmail,
  generateAccessToken,
  hashToken,
} = require('../services/emailGenerator');
const { emitInboxCleared, emitMessageDeleted } = require('../socket/socketManager');

/**
 * POST /api/email/generate
 * Generates a unique, cryptographically random temporary email address and access token.
 */
async function generateEmail(req, res, next) {
  try {
    if (!env.emailDomain) {
      return res.status(503).json({
        error: 'EmailReceivingNotConfigured',
        message: 'Set EMAIL_DOMAIN to your Resend managed receiving domain (for example, your-id.resend.app).',
      });
    }
    const ttlMs = env.inboxTtlMinutes * 60 * 1000;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttlMs);
    const token = generateAccessToken();
    const tokenHash = hashToken(token);

    let created = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const candidateEmail = generateRandomEmail(env.emailDomain);
      try {
        created = await EmailAddress.create({
          email: candidateEmail,
          tokenHash,
          createdAt: now,
          expiresAt,
          isActive: true,
        });
        break;
      } catch (err) {
        // Retry only on duplicate key collision (code 11000)
        if (err.code === 11000 && attempt < 4) {
          continue;
        }
        throw err;
      }
    }

    return res.status(201).json({
      email: created.email,
      token,
      createdAt: created.createdAt,
      expiresAt: created.expiresAt,
      ttlSeconds: Math.floor(ttlMs / 1000),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/email/inbox/:email
 * Returns all active messages for the authenticated temporary email address.
 */
async function getInbox(req, res, next) {
  try {
    const email = req.params.email;
    const messages = await Message.find({
      emailAddress: email,
      expiresAt: { $gt: new Date() },
    })
      .sort({ receivedAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      email,
      expiresAt: req.emailRecord.expiresAt,
      count: messages.length,
      messages,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/email/message/:id
 * Returns a single message if the caller owns its destination inbox.
 */
async function getMessage(req, res, next) {
  try {
    const message = await Message.findById(req.params.id).lean();
    if (!message || message.expiresAt <= new Date()) {
      return res.status(404).json({
        error: 'NotFound',
        message: 'Message not found or has expired.',
      });
    }

    const owner = await EmailAddress.findOne({
      email: message.emailAddress,
      tokenHash: req.inboxTokenHash,
      isActive: true,
      expiresAt: { $gt: new Date() },
    }).lean();

    if (!owner) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to view this message.',
      });
    }

    return res.status(200).json({ message });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/email/message/:id
 * Deletes a single message if the caller owns its destination inbox.
 */
async function deleteMessage(req, res, next) {
  try {
    const message = await Message.findById(req.params.id).lean();
    if (!message) {
      return res.status(404).json({
        error: 'NotFound',
        message: 'Message not found.',
      });
    }

    const owner = await EmailAddress.findOne({
      email: message.emailAddress,
      tokenHash: req.inboxTokenHash,
      isActive: true,
      expiresAt: { $gt: new Date() },
    }).lean();

    if (!owner) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to delete this message.',
      });
    }

    await Message.deleteOne({ _id: message._id });
    emitMessageDeleted(message.emailAddress, String(message._id));

    return res.status(200).json({
      deleted: true,
      id: String(message._id),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/email/inbox/:email
 * Deletes all messages in the authenticated temporary inbox.
 */
async function deleteInboxMessages(req, res, next) {
  try {
    const email = req.params.email;
    const result = await Message.deleteMany({ emailAddress: email });
    emitInboxCleared(email);

    return res.status(200).json({
      deleted: true,
      email,
      deletedCount: result.deletedCount || 0,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  generateEmail,
  getInbox,
  getMessage,
  deleteMessage,
  deleteInboxMessages,
};
