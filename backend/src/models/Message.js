const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    emailAddress: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    sender: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      default: '(No Subject)',
      trim: true,
    },
    textBody: {
      type: String,
      default: '',
    },
    htmlBody: {
      type: String,
      default: '',
    },
    otpCode: {
      type: String,
      default: null,
    },
    receivedAt: {
      type: Date,
      default: Date.now,
      required: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    collection: 'messages',
    versionKey: false,
  }
);

// Compound index for fast inbox queries sorted by newest first
messageSchema.index({ emailAddress: 1, receivedAt: -1 });

// MongoDB TTL index: automatically deletes messages when the temporary inbox expires
messageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Message', messageSchema);
