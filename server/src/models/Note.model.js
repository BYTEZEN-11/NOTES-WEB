'use strict';

const mongoose = require('mongoose');

const ALLOWED_COLORS = [
  'default',
  'red',
  'orange',
  'yellow',
  'green',
  'teal',
  'blue',
  'purple',
  'pink',
  'brown',
];

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title must be at most 200 chars'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
      maxlength: [20000, 'Content must be at most 20000 chars'],
    },
    color: {
      type: String,
      enum: ALLOWED_COLORS,
      default: 'default',
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    folder: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null },
    reminderAt: { type: Date, default: null },
    shareSlug: { type: String, default: null },
    deletedAt: { type: Date, default: null },
    e2eeEnabled: { type: Boolean, default: false },
    attachments: { type: [String], default: [] },
  },
  { timestamps: true }
);

noteSchema.index({ owner: 1, isPinned: -1, updatedAt: -1 });

noteSchema.index({ owner: 1, title: 'text', content: 'text', tags: 'text' });

noteSchema.index({ owner: 1, color: 1, isPinned: -1, updatedAt: -1 });

noteSchema.pre('save', function (next) {
  if (Array.isArray(this.tags)) {
    this.tags = [
      ...new Set(
        this.tags
          .map((t) => String(t).trim().toLowerCase())
          .filter(Boolean)
      ),
    ].slice(0, 20);
  }
  next();
});

noteSchema.statics.ALLOWED_COLORS = ALLOWED_COLORS;

module.exports = mongoose.model('Note', noteSchema);
