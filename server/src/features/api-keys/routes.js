'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { body } = require('express-validator');
const ctrl = require('./controller');

router.use(protect);
router.get('/', ctrl.list);
router.post('/', [body('label').isString().isLength({ min: 1, max: 80 })], validate, ctrl.create);
router.delete('/:id', ctrl.remove);

module.exports = router;