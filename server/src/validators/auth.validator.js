'use strict';

const { body } = require('express-validator');

const toString = (v) => (typeof v === 'string' ? v : undefined);

const registerRules = [
  body('name')
    .customSanitizer(toString)
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 chars'),
  body('email')
    .customSanitizer(toString)
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Email is invalid')
    .normalizeEmail(),
  body('password')
    .customSanitizer(toString)
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 chars')
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
    .matches(/\d/).withMessage('Password must contain a digit'),
];

const loginRules = [
  body('email').customSanitizer(toString).trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Email is invalid'),
  body('password').customSanitizer(toString).notEmpty().withMessage('Password is required'),
];

const refreshRules = [
  body('refreshToken').customSanitizer(toString).notEmpty().withMessage('Refresh token is required').isLength({ min: 20, max: 2048 }),
];

module.exports = { registerRules, loginRules, refreshRules };