'use strict';

const { verifyAccessToken, hashToken } = require('../utils/token.util');
const TokenBlacklist = require('../models/TokenBlacklist.model');
const User = require('../models/User.model');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const MAX_CACHE_SIZE = 10_000;
const CACHE_TTL_MS = 60_000;

class BoundedCache {
  constructor(maxSize, ttlMs) {
    this.maxSize = maxSize;
    this.ttlMs = ttlMs;
    this.map = new Map();
  }

  get(key) {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (entry.exp <= Date.now()) {
      this.map.delete(key);
      return undefined;
    }
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  set(key, value, expiresAt = Date.now() + this.ttlMs) {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.maxSize) {
      const oldest = this.map.keys().next().value;
      this.map.delete(oldest);
    }
    this.map.set(key, { value, exp: expiresAt });
  }

  has(key) {
    return this.get(key) !== undefined;
  }
}

const blacklistCache = new BoundedCache(MAX_CACHE_SIZE, CACHE_TTL_MS);

async function isBlacklisted(decoded, token) {
  const key = decoded.jti || hashToken(token);
  if (blacklistCache.has(key)) return true;
  const exists = await TokenBlacklist.exists({ key });
  if (exists) {
    const expiresAt = decoded.exp ? decoded.exp * 1000 : Date.now() + CACHE_TTL_MS;
    blacklistCache.set(key, true, expiresAt);
    return true;
  }
  return false;
}

const userAuthCache = new BoundedCache(50_000, 60_000);

async function loadUserAuthFields(userId) {
  const cached = userAuthCache.get(userId);
  if (cached) return cached;
  const user = await User.findById(userId)
    .select('+tokenVersion')
    .lean();
  if (!user) return null;
  const fields = {
    exists: true,
    tokenVersion: user.tokenVersion || 0,
    passwordChangedAt: user.passwordChangedAt ? new Date(user.passwordChangedAt).getTime() : null,
    role: user.role || 'user',
  };
  userAuthCache.set(userId, fields);
  return fields;
}

function invalidateUserCache(userId) {
  userAuthCache.set(userId, null, 1);
}

const protect = asyncHandler(async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    throw ApiError.unauthorized('No token provided');
  }
  const token = auth.split(' ')[1];
  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }
  if (decoded.type !== 'access') {
    throw ApiError.unauthorized('Wrong token type');
  }

  if (await isBlacklisted(decoded, token)) {
    throw ApiError.unauthorized('Token has been revoked');
  }

  const fields = await loadUserAuthFields(decoded.sub);
  if (!fields || !fields.exists) throw ApiError.unauthorized('User no longer exists');

  if ((decoded.tv ?? 0) !== fields.tokenVersion) {
    throw ApiError.unauthorized('Token has been revoked');
  }
  if (fields.passwordChangedAt) {
    const changedSec = Math.floor(fields.passwordChangedAt / 1000);
    if (decoded.iat < changedSec) {
      throw ApiError.unauthorized('Password recently changed — please log in again');
    }
  }
  const user = await User.findById(decoded.sub);
  req.user = user;
  req.token = token;
  req.tokenDecoded = decoded;
  next();
});
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(ApiError.forbidden('You are not allowed to perform this action'));
  }
  next();
};
const optionalAuth = asyncHandler(async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return next();
  try {
    const token = auth.split(' ')[1];
    const decoded = verifyAccessToken(token);
    if (decoded.type !== 'access') return next();
    if (await isBlacklisted(decoded, token)) return next();
    const fields = await loadUserAuthFields(decoded.sub);
    if (!fields || !fields.exists) return next();
    if ((decoded.tv ?? 0) !== fields.tokenVersion) return next();
    if (fields.passwordChangedAt) {
      const changedSec = Math.floor(fields.passwordChangedAt / 1000);
      if (decoded.iat < changedSec) return next();
    }
    const user = await User.findById(decoded.sub);
    if (user) req.user = user;
  } catch {
  }
  next();
});
module.exports = {
  protect,
  authorize,
  optionalAuth,
  invalidateUserCache,
  isBlacklisted,
};