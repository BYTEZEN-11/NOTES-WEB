'use strict';

const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    body: { type: String, default: '' },
    tags: { type: [String], default: [] },
    color: { type: String, default: 'default' },
    isPinned: { type: Boolean, default: false },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

templateSchema.index({ owner: 1, name: 1 });

module.exports = mongoose.model('Template', templateSchema);