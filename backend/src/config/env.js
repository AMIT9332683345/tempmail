const path = require('path');

try {
  const dotenv = require('dotenv');
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
  dotenv.config();
} catch (_err) {
  // Environment variables may be injected directly by the runtime (e.g., Render)
}

const env = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || '',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  backendUrl: process.env.BACKEND_URL || 'http://localhost:5000',
  emailProviderApiKey: process.env.EMAIL_PROVIDER_API_KEY || '',
  emailWebhookSecret: process.env.EMAIL_WEBHOOK_SECRET || '',
  emailDomain: (process.env.EMAIL_DOMAIN || '').toLowerCase().trim(),
  jwtSecret: process.env.JWT_SECRET || '',
  inboxTtlMinutes: Math.max(1, parseInt(process.env.INBOX_TTL_MINUTES || '15', 10)),
};

function validateEnv() {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGODB_URI');
  if (env.nodeEnv === 'production') {
    if (!env.emailWebhookSecret) missing.push('EMAIL_WEBHOOK_SECRET');
    if (!env.emailProviderApiKey) missing.push('EMAIL_PROVIDER_API_KEY');
    if (!env.emailDomain) missing.push('EMAIL_DOMAIN');
    if (!env.jwtSecret) missing.push('JWT_SECRET');
  }
  if (missing.length > 0) {
    console.warn(`[env] Warning: Missing environment variables: ${missing.join(', ')}`);
  }
}

module.exports = { env, validateEnv };
