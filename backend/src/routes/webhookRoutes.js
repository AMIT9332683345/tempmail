const express = require('express');
const multer = require('multer');
const { handleInboundWebhook } = require('../controllers/webhookController');
const { webhookLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Mailgun inbound routes often POST multipart/form-data (with or without attachments)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max attachment/field limit
    fields: 100,
    files: 10,
  },
});

router.post('/inbound', webhookLimiter, upload.any(), handleInboundWebhook);

module.exports = router;
