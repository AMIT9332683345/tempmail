const EmailAddress = require('../models/EmailAddress');
const { hashToken } = require('../services/emailGenerator');

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const headerToken = req.headers['x-inbox-token'];
  if (typeof headerToken === 'string' && headerToken.trim().length > 0) {
    return headerToken.trim();
  }
  return null;
}

/**
 * Middleware to verify ownership of a temporary email address via its secret access token.
 * Expects :email route parameter or attaches req.inboxTokenHash for message-level checks.
 */
async function requireInboxToken(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Inbox access token is required.',
      });
    }

    const tokenHash = hashToken(token);
    req.inboxTokenHash = tokenHash;

    if (req.params.email) {
      const normalizedEmail = req.params.email.toLowerCase().trim();
      const record = await EmailAddress.findOne({
        email: normalizedEmail,
        tokenHash,
        isActive: true,
        expiresAt: { $gt: new Date() },
      }).lean();

      if (!record) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Invalid token or expired temporary email address.',
        });
      }

      req.emailRecord = record;
    }

    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireInboxToken, extractToken };
