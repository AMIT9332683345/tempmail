const express = require('express');
const { handleInboundWebhook } = require('../controllers/webhookController');
const { webhookLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/inbound', webhookLimiter, handleInboundWebhook);

module.exports = router;
