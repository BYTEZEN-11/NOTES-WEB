'use strict';

const mongoose = require('mongoose');

const shareLinkSchema = new mongoose.Schema(
  {
    noteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    permission: { type: String, enum: ['view', 'edit'], default: 'view' },
    expiresAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
    visits: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ShareLink', shareLinkSchema);