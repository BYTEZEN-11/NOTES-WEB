'use strict';

const mongoose = require('mongoose');

const folderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    color: { type: String, default: 'default', maxlength: 30 },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

folderSchema.index({ owner: 1, name: 1 });
folderSchema.index({ owner: 1, parentId: 1 });

module.exports = mongoose.model('Folder', folderSchema);