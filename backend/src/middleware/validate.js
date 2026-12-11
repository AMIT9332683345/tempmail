const mongoose = require('mongoose');

const EMAIL_REGEX = /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

function validateEmailParam(req, res, next) {
  const email = req.params.email;
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({
      error: 'ValidationError',
      message: 'Invalid email address format.',
    });
  }
  req.params.email = email.toLowerCase().trim();
  return next();
}

function validateObjectIdParam(req, res, next) {
  const id = req.params.id;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      error: 'ValidationError',
      message: 'Invalid message ID format.',
    });
  }
  return next();
}

module.exports = { validateEmailParam, validateObjectIdParam, EMAIL_REGEX };
