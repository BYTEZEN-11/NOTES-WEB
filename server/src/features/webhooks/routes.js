'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { body } = require('express-validator');
const ctrl = require('./controller');

const createRules = [
  body('url').isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('events').optional().isArray(),
  body('events.*').optional().isString(),
  body('secret').optional().isString().isLength({ max: 200 }),
];

router.use(protect);
router.get('/', ctrl.list);
router.post('/', createRules, validate, ctrl.create);
router.delete('/:id', ctrl.remove);
router.post('/:id/test', ctrl.test);

module.exports = router;