'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { body } = require('express-validator');
const ctrl = require('./controller');

const rules = [
  body('name').optional().isString().isLength({ min: 1, max: 80 }),
  body('color').optional().isString().isLength({ max: 30 }),
  body('parentId').optional().isMongoId(),
];

router.use(protect);
router.get('/', ctrl.list);
router.post('/', rules, validate, ctrl.create);
router.patch('/:id', rules, validate, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;