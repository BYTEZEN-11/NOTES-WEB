'use strict';

const mongoose = require('mongoose');

const webhookSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    url: { type: String, required: true, maxlength: 500 },
    events: { type: [String], default: ['note.created', 'note.updated', 'note.deleted'] },
    secret: { type: String, default: null, select: false },
    enabled: { type: Boolean, default: true },
    lastDeliveredAt: { type: Date, default: null },
    lastError: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Webhook', webhookSchema);