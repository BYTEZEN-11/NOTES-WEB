'use strict';

const { body } = require('express-validator');

const toStr = (v) => (typeof v === 'string' ? v : undefined);

const createRules = [
  body('name').customSanitizer(toStr).isLength({ min: 1, max: 80 }).withMessage('name is required'),
  body('body').customSanitizer(toStr).optional({ values: 'falsy' }),
  body('color').optional().isString().isLength({ max: 30 }),
  body('isPinned').optional().isBoolean().toBoolean(),
  body('tags').optional().isArray({ max: 20 }),
  body('tags.*').optional().isString().isLength({ max: 30 }),
];

const updateRules = createRules;

module.exports = { createRules, updateRules };