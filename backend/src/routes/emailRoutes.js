const express = require('express');
const {
  generateEmail,
  getInbox,
  getMessage,
  deleteMessage,
  deleteInboxMessages,
} = require('../controllers/emailController');
const { requireInboxToken } = require('../middleware/authToken');
const { generateLimiter, apiLimiter } = require('../middleware/rateLimiter');
const { validateEmailParam, validateObjectIdParam } = require('../middleware/validate');

const router = express.Router();

router.post('/generate', generateLimiter, generateEmail);

router.get('/inbox/:email', apiLimiter, validateEmailParam, requireInboxToken, getInbox);

router.delete('/inbox/:email', apiLimiter, validateEmailParam, requireInboxToken, deleteInboxMessages);

router.get('/message/:id', apiLimiter, validateObjectIdParam, requireInboxToken, getMessage);

router.delete('/message/:id', apiLimiter, validateObjectIdParam, requireInboxToken, deleteMessage);

module.exports = router;
