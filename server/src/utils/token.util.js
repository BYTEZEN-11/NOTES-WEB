'use strict';

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const TokenBlacklist = require('../models/TokenBlacklist.model');

function requiredSecret(name) {
  const v = process.env[name];
  if (!v || typeof v !== 'string') {
    throw new Error(`${name} is required`);
  }
  if (v.length < 32) {
    throw new Error(`${name} must be at least 32 characters`);
  }
  const placeholderPatterns = [
    'replace_with_a_long_random_string',
    'changeme',
    'dev_access_secret',
    'dev_refresh_secret',
  ];
  if (placeholderPatterns.some((p) => v.toLowerCase().includes(p))) {
    throw new Error(
      `${name} looks like a placeholder. Set a strong random value in production.`
    );
  }
  return v;
}
const ACCESS_SECRET = requiredSecret('JWT_SECRET');
const REFRESH_SECRET = requiredSecret('JWT_REFRESH_SECRET');
const ACCESS_EXPIRES = process.env.JWT_EXPIRES_IN || '15m';
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

const ALGOS = ['HS256'];
function signAccessToken(userId, jti, tokenVersion = 0) {
  return jwt.sign(
    { sub: userId.toString(), type: 'access', jti, tv: tokenVersion },
    ACCESS_SECRET,
    { expiresIn: ACCESS_EXPIRES, algorithm: ALGOS[0] }
  );
}
function signRefreshToken(userId, jti, tokenVersion = 0) {
  return jwt.sign(
    { sub: userId.toString(), type: 'refresh', jti, tv: tokenVersion },
    REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES, algorithm: ALGOS[0] }
  );
}
function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET, { algorithms: ALGOS });
}

function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET, { algorithms: ALGOS });
}

async function blacklistToken(decoded, fallbackToken) {
  try {
    if (!decoded || !decoded.exp) return;
    const expiresAt = new Date(decoded.exp * 1000);
    const key = decoded.jti || hashToken(fallbackToken || '');
    await TokenBlacklist.updateOne(
      { key },
      { $setOnInsert: { key, expiresAt } },
      { upsert: true }
    );
  } catch (err) {
    if (err && err.code !== 11000) throw err;
  }
}
function hashRefresh(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
function newJti() {
  return crypto.randomBytes(16).toString('hex');
}
module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  blacklistToken,
  hashRefresh,
  hashToken,
  newJti,
};
