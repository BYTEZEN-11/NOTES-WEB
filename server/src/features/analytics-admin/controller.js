'use strict';

const Note = require('../../models/Note.model');
const User = require('../../models/User.model');
const ApiError = require('../../utils/ApiError');
const { listFlags } = require('../../shared/featureFlags');

exports.summary = async (req, res) => {
  const ownerId = req.user._id;
  const [total, byColor, topTags, last7days] = await Promise.all([
    Note.countDocuments({ owner: ownerId, deletedAt: null }),
    Note.aggregate([
      { $match: { owner: ownerId, deletedAt: null } },
      { $group: { _id: '$color', count: { $sum: 1 } } },
    ]),
    Note.aggregate([
      { $match: { owner: ownerId, deletedAt: null } },
      { $unwind: { path: '$tags', preserveNullAndEmptyArrays: false } },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    Note.aggregate([
      { $match: { owner: ownerId, createdAt: { $gte: new Date(Date.now() - 7 * 24 * 3600 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);
  res.json({ success: true, data: { total, byColor, topTags, last7days } });
};

exports.listUsers = async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    User.find({}, '-password -refreshTokenHash -refreshTokenJti -twofaSecret').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(),
  ]);
  res.json({ success: true, data: { items: items.map((u) => ({ ...u, _id: String(u._id) })), pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) } } });
};

exports.setRole = async (req, res) => {
  const { role } = req.body || {};
  if (!['user', 'admin'].includes(role)) throw ApiError.badRequest('Invalid role');
  const u = await User.findByIdAndUpdate(req.params.id, { $set: { role } }, { new: true, fields: '-password -refreshTokenHash -refreshTokenJti -twofaSecret' });
  if (!u) throw ApiError.notFound('User not found');
  res.json({ success: true, data: { user: { ...u.toObject(), _id: String(u._id) } } });
};

exports.flags = async (_req, res) => {
  res.json({ success: true, data: { flags: listFlags() } });
};