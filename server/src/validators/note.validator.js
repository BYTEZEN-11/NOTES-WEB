'use strict';

const { body, param } = require('express-validator');
const Note = require('../models/Note.model');

const toString = (v) => (typeof v === 'string' ? v : undefined);
const toBool = (v) => (typeof v === 'boolean' ? v : v === 'true');

const colorValidator = body('color')
  .optional()
  .customSanitizer(toString)
  .isIn(Note.ALLOWED_COLORS)
  .withMessage(`color must be one of: ${Note.ALLOWED_COLORS.join(', ')}`);

const tagsArrayValidator = body('tags')
  .optional()
  .isArray({ max: 20 }).withMessage('tags must be an array of up to 20');
const tagItemValidator = body('tags.*')
  .optional()
  .customSanitizer(toString)
  .isString()
  .isLength({ max: 30 });

const createRules = [
  body('title').customSanitizer(toString).trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('content').customSanitizer(toString).trim().notEmpty().withMessage('Content is required').isLength({ max: 20000 }),
  colorValidator,
  body('isPinned').optional().customSanitizer(toBool).isBoolean().withMessage('isPinned must be boolean'),
  tagsArrayValidator,
  tagItemValidator,
];

const updateRules = [
  param('id').isMongoId().withMessage('Invalid note id'),
  body('title').optional().customSanitizer(toString).trim().notEmpty().isLength({ max: 200 }),
  body('content').optional().customSanitizer(toString).trim().notEmpty().isLength({ max: 20000 }),
  colorValidator,
  body('isPinned').optional().customSanitizer(toBool).isBoolean(),
  tagsArrayValidator,
  tagItemValidator,
];

const idParamRule = [param('id').isMongoId().withMessage('Invalid note id')];

const pinRules = [
  param('id').isMongoId().withMessage('Invalid note id'),
  body('isPinned').customSanitizer(toBool).isBoolean().withMessage('isPinned must be boolean'),
];

module.exports = { createRules, updateRules, idParamRule, pinRules };