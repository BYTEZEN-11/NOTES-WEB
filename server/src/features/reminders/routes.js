'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { body } = require('express-validator');
const ctrl = require('./controller');

router.use(protect);
router.get('/upcoming', ctrl.upcoming);
router.post('/:noteId', [body('reminderAt').isISO8601()], validate, ctrl.set);
router.delete('/:noteId', ctrl.clear);

module.exports = router;