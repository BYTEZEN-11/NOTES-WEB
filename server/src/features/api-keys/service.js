'use strict';

const crypto = require('crypto');
const ApiKey = require('./model');
const ApiError = require('../../utils/ApiError');

const isValidId = (id) => typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/);

function hash(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

exports.list = async (ownerId) => {
  const items = await ApiKey.find({ owner: ownerId }).sort({ createdAt: -1 }).lean();
  return items.map((k) => ({ _id: String(k._id), label: k.label, scopes: k.scopes, lastUsedAt: k.lastUsedAt, revokedAt: k.revokedAt, createdAt: k.createdAt }));
};

exports.create = async (ownerId, { label, scopes }) => {
  const raw = `pat_${crypto.randomBytes(24).toString('base64url')}`;
  await ApiKey.create({ owner: ownerId, label, hash: hash(raw), scopes: Array.isArray(scopes) && scopes.length ? scopes : ['notes:read', 'notes:write'] });
  return { token: raw };
};

exports.remove = async (ownerId, id) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid id');
  const k = await ApiKey.findOneAndDelete({ _id: id, owner: ownerId });
  if (!k) throw ApiError.notFound('API key not found');
  return { _id: String(k._id) };
};

exports.lookup = async (token) => {
  if (!token) return null;
  const k = await ApiKey.findOne({ hash: hash(String(token)), revokedAt: null });
  if (!k) return null;
  k.lastUsedAt = new Date();
  await k.save();
  return { owner: k.owner, scopes: k.scopes };
};