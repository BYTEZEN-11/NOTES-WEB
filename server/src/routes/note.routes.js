'use strict';

const { Router } = require('express');
const ctrl = require('../controllers/note.controller');
const validate = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');
const { createRules, updateRules, idParamRule, pinRules } = require('../validators/note.validator');

const router = Router();

router.use(protect); 

router.get('/', ctrl.list);
router.get('/meta/tags', ctrl.listTags);
router.get('/meta/colors', ctrl.colors);

router.get('/:id', idParamRule, validate, ctrl.get);
router.post('/', createRules, validate, ctrl.create);
router.patch('/:id', updateRules, validate, ctrl.update);
router.patch('/:id/pin', pinRules, validate, ctrl.togglePin);
router.delete('/:id', idParamRule, validate, ctrl.remove);

module.exports = router;
