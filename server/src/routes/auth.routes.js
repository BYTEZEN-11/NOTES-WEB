'use strict';

const { Router } = require('express');
const auth = require('../controllers/auth.controller');
const validate = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');
const { registerRules, loginRules, refreshRules } = require('../validators/auth.validator');

const router = Router();

router.post('/register', registerRules, validate, auth.register);
router.post('/login', loginRules, validate, auth.login);
router.post('/refresh', refreshRules, validate, auth.refresh);
router.post('/logout', protect, auth.logout);
router.get('/me', protect, auth.me);

module.exports = router;
