'use strict';

const Activity = require('./model');
const User = require('../../models/User.model');
const ApiError = require('../../utils/ApiError');
const { serializeUser } = require('../../dtos/auth.dto');

exports.list = async (ownerId, { limit = 50, before } = {}) => {
  const q = { actor: ownerId };
  if (before) q.createdAt = { $lt: new Date(before) };
  const items = await Activity.find(q).sort({ createdAt: -1 }).limit(Math.min(limit, 200)).lean();
  return items.map((a) => ({ _id: String(a._id), action: a.action, target: a.target, metadata: a.metadata, ip: a.ip, createdAt: a.createdAt }));
};

exports.record = async (actorId, action, { target = null, metadata = {}, ip = null } = {}) => {
  try { await Activity.create({ actor: actorId, action, target, metadata, ip }); } catch {}
};

exports.getProfile = async (ownerId) => {
  const u = await User.findById(ownerId);
  if (!u) throw ApiError.notFound('User not found');
  return serializeUser(u);
};

exports.updateProfile = async (ownerId, { name }) => {
  const update = {};
  if (typeof name === 'string' && name.trim().length >= 2) update.name = name.trim();
  if (Object.keys(update).length === 0) throw ApiError.badRequest('No updatable fields');
  const u = await User.findByIdAndUpdate(ownerId, update, { new: true });
  if (!u) throw ApiError.notFound('User not found');
  return serializeUser(u);
};

exports.changePassword = async (ownerId, current, next) => {
  const u = await User.findById(ownerId).select('+password');
  if (!u) throw ApiError.notFound('User not found');
  const ok = await u.comparePassword(current);
  if (!ok) throw ApiError.badRequest('Current password is incorrect');
  u.password = next;
  u.tokenVersion = (u.tokenVersion || 0) + 1;
  await u.save();
  return { changed: true };
};

let installed = false;
exports.installHooks = () => {
  if (installed) return;
  installed = true;
  try {
    const auth = require('../../services/auth.service');
    const origLogin = auth.login;
    auth.login = async function (...args) {
      const result = await origLogin.apply(this, args);
      try { await exports.record(result?.user?._id || 'unknown', 'auth.login', { ip: args[0]?.ip }); } catch {}
      return result;
    };
  } catch {}
};