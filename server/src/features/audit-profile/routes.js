'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { body, query } = require('express-validator');
const ctrl = require('./controller');

router.use(protect);

router.get('/profile', ctrl.getProfile);
router.patch('/profile', [body('name').optional().isString().isLength({ min: 2, max: 60 })], validate, ctrl.updateProfile);
router.post('/profile/password', [body('current').isString(), body('next').isString().isLength({ min: 8 })], validate, ctrl.changePassword);

router.get('/activity', [query('limit').optional().isInt({ min: 1, max: 200 })], validate, ctrl.list);

module.exports = router;