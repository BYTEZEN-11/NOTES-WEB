'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { body } = require('express-validator');
const ctrl = require('./controller');

router.use(protect);
router.get('/saved', ctrl.list);
router.post('/saved', [body('name').isString().isLength({ min: 1, max: 80 }), body('query').isObject()], validate, ctrl.create);
router.delete('/saved/:id', ctrl.remove);

module.exports = router;