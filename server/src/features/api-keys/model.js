'use strict';

const mongoose = require('mongoose');

const apiKeySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    label: { type: String, required: true, maxlength: 80 },
    hash: { type: String, required: true, index: true },
    scopes: { type: [String], default: ['notes:read', 'notes:write'] },
    lastUsedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ApiKey', apiKeySchema);