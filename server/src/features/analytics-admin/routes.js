'use strict';

const router = require('express').Router();
const { protect, authorize } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { query } = require('express-validator');
const ctrl = require('./controller');

router.use(protect);

router.get('/summary', ctrl.summary);

router.use('/admin', authorize('admin'));
router.get('/admin/users', [query('page').optional().isInt({ min: 1 }), query('limit').optional().isInt({ min: 1, max: 100 })], validate, ctrl.listUsers);
router.patch('/admin/users/:id/role', ctrl.setRole);
router.get('/admin/flags', ctrl.flags);

module.exports = router;