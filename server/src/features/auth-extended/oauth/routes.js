'use strict';

const router = require('express').Router();
const ctrl = require('./controller');

router.get('/:provider/start', ctrl.start);
router.get('/:provider/callback', ctrl.callback);
router.post('/:provider/link', ctrl.link);

module.exports = router;