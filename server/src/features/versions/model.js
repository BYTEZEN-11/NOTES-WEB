'use strict';

const mongoose = require('mongoose');

const noteVersionSchema = new mongoose.Schema(
  {
    noteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    editKind: { type: String, enum: ['update', 'delete', 'create', 'restore'], default: 'update' },
    editedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

noteVersionSchema.index({ noteId: 1, createdAt: -1 });

module.exports = mongoose.model('NoteVersion', noteVersionSchema);