'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const { tryRequire } = require('../../shared/optional');
const ctrl = require('./controller');

const multer = tryRequire('multer');
const upload = multer ? multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }) : null;

router.use(protect);

router.post('/:id', (req, res, next) => {
  if (!upload) return res.status(501).json({ success: false, message: 'multer not installed; attachments disabled' });
  upload.single('file')(req, res, (err) => {
    if (err) return next(err);
    return ctrl.upload(req, res, next);
  });
});

router.get('/note/:noteId', ctrl.list);
router.delete('/:id', ctrl.remove);

module.exports = router;