'use strict';

const router = require('express').Router();
const { protect } = require('../../../middleware/auth.middleware');
const validate = require('../../../middleware/validate.middleware');
const { body } = require('express-validator');
const ctrl = require('./controller');

router.post('/verify/request', protect, ctrl.requestVerify);
router.get('/verify/:token', ctrl.verify);
router.post('/password/reset/request', [body('email').isEmail().toLowerCase()], validate, ctrl.requestReset);
router.post('/password/reset/confirm', [body('token').isString(), body('password').isString().isLength({ min: 8 })], validate, ctrl.confirmReset);

module.exports = router;