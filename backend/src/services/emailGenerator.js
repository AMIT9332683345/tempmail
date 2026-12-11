const crypto = require('crypto');

const ADJECTIVES = [
  'swift', 'bright', 'calm', 'clear', 'crisp', 'keen', 'lunar', 'mint',
  'nova', 'prism', 'pulse', 'rapid', 'solar', 'spark', 'vivid', 'zen',
];

const NOUNS = [
  'amber', 'atlas', 'beacon', 'breeze', 'cloud', 'comet', 'drift', 'echo',
  'ember', 'flint', 'harbor', 'horizon', 'orbit', 'pebble', 'river', 'summit',
];

/**
 * Generates a cryptographically secure random email alias.
 * Format: <adj>-<noun>-<6-hex-chars>@<domain>
 * Provides ~256 * 16,777,216 (>4.2 billion) combinations with CSPRNG entropy.
 */
function generateRandomEmail(domain) {
  const adjIdx = crypto.randomInt(0, ADJECTIVES.length);
  const nounIdx = crypto.randomInt(0, NOUNS.length);
  const randomSuffix = crypto.randomBytes(4).toString('hex'); // 8 hex chars = 32 bits
  const localPart = `${ADJECTIVES[adjIdx]}.${NOUNS[nounIdx]}.${randomSuffix}`;
  return `${localPart}@${domain.toLowerCase().trim()}`;
}

/**
 * Generates a 256-bit cryptographically secure access token for inbox ownership.
 */
function generateAccessToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Hashes an access token using SHA-256 so raw tokens are never stored in MongoDB.
 */
function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

module.exports = {
  generateRandomEmail,
  generateAccessToken,
  hashToken,
};
