'use strict';

const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema(
  {
    noteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    filename: { type: String, required: true, maxlength: 255 },
    mime: { type: String, required: true, maxlength: 100 },
    size: { type: Number, required: true },
    storageKey: { type: String, required: true },
    url: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Attachment', attachmentSchema);