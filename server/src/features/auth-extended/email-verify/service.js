'use strict';

const crypto = require('crypto');
const EmailToken = require('./model');
const User = require('../../../models/User.model');
const ApiError = require('../../../utils/ApiError');
const { send } = require('../../../shared/mailer');

function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

async function issueToken(userId, kind, ttlMinutes = 60) {
  const raw = crypto.randomBytes(24).toString('base64url');
  const tokenHash = hashToken(raw);
  await EmailToken.create({ userId, tokenHash, kind, expiresAt: new Date(Date.now() + ttlMinutes * 60_000) });
  return raw;
}

exports.requestVerify = async (user) => {
  const raw = await issueToken(user._id, 'verify', 60 * 24);
  const url = `${process.env.CLIENT_ORIGIN || 'http://localhost:5173'}/verify-email?token=${raw}`;
  await send({
    to: user.email,
    subject: 'Verify your email',
    text: `Click to verify: ${url}`,
    html: `<p>Click to verify your email:</p><p><a href="${url}">${url}</a></p>`,
  });
  return { sent: true };
};

exports.verifyEmail = async (raw) => {
  const tokenHash = hashToken(raw);
  const t = await EmailToken.findOne({ tokenHash, kind: 'verify' });
  if (!t || t.usedAt) throw ApiError.badRequest('Invalid or expired token');
  if (t.expiresAt < new Date()) throw ApiError.badRequest('Token expired');
  t.usedAt = new Date();
  await t.save();
  await User.updateOne({ _id: t.userId }, { $set: { emailVerified: true } });
  return { verified: true };
};

exports.requestReset = async (email) => {
  const user = await User.findOne({ email: String(email || '').toLowerCase() });
  if (!user) return { sent: false };
  const raw = await issueToken(user._id, 'reset', 30);
  const url = `${process.env.CLIENT_ORIGIN || 'http://localhost:5173'}/reset-password?token=${raw}`;
  await send({
    to: user.email,
    subject: 'Reset your password',
    text: `Click to reset: ${url}`,
    html: `<p>Reset link:</p><p><a href="${url}">${url}</a></p>`,
  });
  return { sent: true };
};

exports.confirmReset = async (raw, newPassword) => {
  const tokenHash = hashToken(raw);
  const t = await EmailToken.findOne({ tokenHash, kind: 'reset' });
  if (!t || t.usedAt) throw ApiError.badRequest('Invalid or expired token');
  if (t.expiresAt < new Date()) throw ApiError.badRequest('Token expired');
  const user = await User.findById(t.userId);
  if (!user) throw ApiError.notFound('User not found');
  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  t.usedAt = new Date();
  await t.save();
  return { reset: true };
};