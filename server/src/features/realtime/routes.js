'use strict';

const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const sseHub = require('../../shared/sseHub');
const Note = require('../../models/Note.model');

router.get('/stream', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders?.();
  res.write(`event: ready\ndata: ${JSON.stringify({ at: Date.now() })}\n\n`);
  const userId = String(req.user._id);
  sseHub.add(userId, res);
  const heartbeat = setInterval(() => {
    try { res.write(`: ping ${Date.now()}\n\n`); } catch {}
  }, 25000);
  req.on('close', () => {
    clearInterval(heartbeat);
    sseHub.remove(userId, res);
  });
});

router.get('/snapshot', protect, async (req, res) => {
  const items = await Note.find({ owner: req.user._id, deletedAt: null }).sort({ updatedAt: -1 }).limit(50).lean();
  res.json({ success: true, data: { items: items.map((n) => ({ _id: String(n._id), updatedAt: n.updatedAt, title: n.title })) } });
});

module.exports = router;