'use strict';

const router = require('express').Router();
const { protect } = require('../../../middleware/auth.middleware');
const validate = require('../../../middleware/validate.middleware');
const { body } = require('express-validator');
const ctrl = require('./controller');

router.post('/setup', protect, ctrl.setup);
router.post('/verify', protect, [body('code').isString().isLength({ min: 6, max: 8 })], validate, ctrl.verify);
router.post('/disable', protect, [body('code').isString().isLength({ min: 6, max: 8 })], validate, ctrl.disable);

module.exports = router;