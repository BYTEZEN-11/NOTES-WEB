'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { createRules, updateRules } = require('./validator');
const ctrl = require('./controller');

router.use(protect);

router.get('/', ctrl.list);
router.post('/', createRules, validate, ctrl.create);
router.post('/seed', ctrl.seed);
router.patch('/:id', updateRules, validate, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;