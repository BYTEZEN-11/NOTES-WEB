'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { query } = require('express-validator');
const ctrl = require('./controller');

router.use(protect);
router.get('/', [query('noteId').isMongoId(), query('page').optional().isInt({ min: 1 }), query('limit').optional().isInt({ min: 1, max: 100 })], validate, ctrl.list);
router.post('/:id/restore', ctrl.restore);

module.exports = router;