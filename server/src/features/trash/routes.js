'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { query } = require('express-validator');
const ctrl = require('./controller');

router.use(protect);
router.get('/', [query('page').optional().isInt({ min: 1 }), query('limit').optional().isInt({ min: 1, max: 100 })], validate, ctrl.list);
router.post('/empty', ctrl.empty);
router.post('/:id/restore', ctrl.restore);
router.post('/:id/soft', ctrl.softDelete);
router.delete('/:id', ctrl.remove);

module.exports = router;