'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { body, query } = require('express-validator');
const ctrl = require('./controller');

const createRules = [
  body('noteId').isMongoId(),
  body('permission').optional().isIn(['view', 'edit']),
  body('expiresAt').optional().isISO8601(),
];

router.get('/public/:slug', ctrl.publicGet);

router.use(protect);

router.get('/', [query('noteId').optional().isMongoId()], validate, ctrl.list);
router.post('/', createRules, validate, ctrl.create);
router.delete('/:id', ctrl.remove);

module.exports = router;