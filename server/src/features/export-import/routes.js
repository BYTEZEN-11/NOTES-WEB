'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { body } = require('express-validator');
const { tryRequire } = require('../../shared/optional');
const multer = tryRequire('multer');
const service = require('./service');
const ctrl = require('./controller');

router.use(protect);

const upload = multer ? multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }) : null;

const formatRule = [body('format').optional().isIn(['json', 'md', 'pdf', 'markdown'])];

router.get('/', formatRule, validate, async (req, res, next) => {
  try {
    const result = await service.exportNotes(req.user._id, req.query.format || 'json');
    res.setHeader('Content-Type', result.mime);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.body);
  } catch (err) { next(err); }
});

router.post('/imports', (req, res, next) => {
  if (!upload) return res.status(501).json({ success: false, message: 'multer not installed; import unavailable' });
  upload.single('file')(req, res, (err) => {
    if (err) return next(err);
    return ctrl.importNotes(req, res, next);
  });
});

module.exports = router;