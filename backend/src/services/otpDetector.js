/**
 * Intelligent OTP Detection Service
 * Extracts 4-8 digit verification codes from email subjects and bodies
 * while filtering out phone numbers, dates, years, prices, and unrelated numbers.
 */

const OTP_KEYWORDS = [
  'otp',
  'one-time',
  'one time',
  'verification',
  'verify',
  'passcode',
  'pin',
  'security code',
  'auth code',
  'authentication',
  'login code',
  'sign-in code',
  'signin code',
  'confirm',
  'confirmation',
  '2fa',
  'mfa',
  'two-factor',
  'two factor',
  'access code',
  'activation code',
  'reset code',
  'secret code',
  'code is',
  'code:',
  'use code',
  'enter code',
  'your code',
];

const NEGATIVE_CONTEXT_KEYWORDS = [
  'phone',
  'tel',
  'call',
  'fax',
  'mobile',
  'whatsapp',
  'invoice',
  'order #',
  'order id',
  'tracking',
  'zip',
  'postal',
  'po box',
  'p.o. box',
  'street',
  'ave',
  'copyright',
  '©',
  'port',
  'ext',
  'extension',
  'usd',
  'eur',
  'inr',
  'gbp',
  'price',
  'total',
  'amount',
  'balance',
  'salary',
];

function stripHtmlTags(html = '') {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function preprocessText(rawText = '') {
  let text = String(rawText);

  // Remove URLs and email addresses so IDs/ports/hashes inside URLs aren't matched
  text = text.replace(/https?:\/\/[^\s]+/gi, ' ');
  text = text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, ' ');

  // Remove explicit phone numbers (e.g., +1-800-555-0199, (415) 555-1234, +91 98765 43210)
  text = text.replace(/(?:\+\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/g, ' ');
  text = text.replace(/\+\d{1,3}[\s.-]?\d{4,5}[\s.-]?\d{4,6}/g, ' ');

  // Remove dates (YYYY-MM-DD, DD/MM/YYYY, MM-DD-YYYY, etc.)
  text = text.replace(/\b\d{4}[-/.]\d{1,2}[-/.]\d{1,2}\b/g, ' ');
  text = text.replace(/\b\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}\b/g, ' ');

  // Remove times (HH:MM:SS or HH:MM)
  text = text.replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, ' ');

  // Remove currency amounts ($1,234.56, ₹5000, €1000)
  text = text.replace(/[$€£¥₹]\s?\d[\d,]*(?:\.\d+)?/g, ' ');

  // Remove hex colors (#123456)
  text = text.replace(/#[0-9a-fA-F]{6}\b/g, ' ');

  return text;
}

function isLikelyYear(numStr, contextLower) {
  if (numStr.length !== 4) return false;
  const val = parseInt(numStr, 10);
  if (val < 1900 || val > 2099) return false;
  // Allow 4-digit numbers in 1900-2099 only if strong OTP keywords are right next to it
  const hasStrongOtpContext = OTP_KEYWORDS.some((kw) => contextLower.includes(kw));
  return !hasStrongOtpContext;
}

function isRepeatingOrTrivial(numStr) {
  return /^(\d)\1+$/.test(numStr);
}

/**
 * Extracts the best 4-8 digit OTP code from subject and body.
 * @param {object} params
 * @param {string} params.subject
 * @param {string} params.textBody
 * @param {string} params.htmlBody
 * @returns {string|null}
 */
function detectOtp({ subject = '', textBody = '', htmlBody = '' } = {}) {
  const plainBody = textBody && textBody.trim().length > 0
    ? textBody
    : stripHtmlTags(htmlBody);

  const sources = [
    { text: preprocessText(subject), weightBonus: 25 },
    { text: preprocessText(plainBody), weightBonus: 0 },
  ];

  const candidates = [];

  for (const source of sources) {
    const { text, weightBonus } = source;
    if (!text) continue;

    // 1. Match contiguous 4-8 digit numbers (allowing trailing sentence period, rejecting decimals)
    const contiguousRegex = /(?<![A-Za-z0-9]|\d\.)(\d{4,8})(?![A-Za-z0-9]|\.\d)/g;
    let match;
    while ((match = contiguousRegex.exec(text)) !== null) {
      const code = match[1];
      const start = Math.max(0, match.index - 70);
      const end = Math.min(text.length, match.index + code.length + 50);
      const windowText = text.slice(start, end).toLowerCase();
      const beforeText = text.slice(Math.max(0, match.index - 40), match.index).toLowerCase();

      if (isLikelyYear(code, windowText)) continue;

      let score = weightBonus;

      // Length preference: 6 digits is the most common OTP length, followed by 4, 5, 8, 7
      if (code.length === 6) score += 20;
      else if (code.length === 4) score += 14;
      else if (code.length === 5 || code.length === 8) score += 10;
      else score += 6;

      // Positive OTP context scoring
      let keywordHits = 0;
      for (const kw of OTP_KEYWORDS) {
        if (windowText.includes(kw)) {
          keywordHits += 1;
          score += beforeText.includes(kw) ? 35 : 22;
        }
      }

      // Direct separator pattern like "code: 123456" or "OTP is 123456"
      if (/(?:otp|code|pin|passcode|token)\s*(?:is|:|=|-)\s*$/i.test(beforeText)) {
        score += 35;
      }

      // Negative context penalties
      for (const neg of NEGATIVE_CONTEXT_KEYWORDS) {
        if (windowText.includes(neg)) {
          score -= 40;
        }
      }

      if (isRepeatingOrTrivial(code)) {
        score -= 10;
      }

      // Require at least some OTP context if the number is 4 digits, or reasonable score overall
      if (keywordHits > 0 || (code.length === 6 && score >= 20)) {
        candidates.push({ code, score });
      }
    }

    // 2. Match hyphen/space-separated 6-digit codes like "123-456" or "123 456" ONLY with strong OTP context
    const splitRegex = /(?<![A-Za-z0-9])(\d{3})[\s-](\d{3})(?![A-Za-z0-9])/g;
    while ((match = splitRegex.exec(text)) !== null) {
      const code = `${match[1]}${match[2]}`;
      const start = Math.max(0, match.index - 70);
      const end = Math.min(text.length, match.index + match[0].length + 50);
      const windowText = text.slice(start, end).toLowerCase();

      const hasOtpContext = OTP_KEYWORDS.some((kw) => windowText.includes(kw));
      const hasNegative = NEGATIVE_CONTEXT_KEYWORDS.some((kw) => windowText.includes(kw));
      if (hasOtpContext && !hasNegative) {
        candidates.push({ code, score: 50 + weightBonus });
      }
    }
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0].score >= 20 ? candidates[0].code : null;
}

module.exports = { detectOtp, stripHtmlTags };
