'use strict';

const User = require('../models/User.model');
const ApiError = require('../utils/ApiError');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashRefresh,
  blacklistToken,
  newJti,
} = require('../utils/token.util');
const { serializeUser } = require('../dtos/auth.dto');
const { invalidateUserCache } = require('../middleware/auth.middleware');
const { audit: auditLogger } = require('../config/logger');

const REFRESH_GRACE_MS = 30_000; 

function issueTokens(user) {
  const accessJti = newJti();
  const refreshJti = newJti();
  const tv = user.tokenVersion || 0;
  const accessToken = signAccessToken(user._id, accessJti, tv);
  const refreshToken = signRefreshToken(user._id, refreshJti, tv);
  return { accessToken, refreshToken, accessJti, refreshJti };
}

async function persistRefresh(user, refreshJti, refreshToken) {
  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        refreshTokenHash: hashRefresh(refreshToken),
        refreshTokenJti: refreshJti,
      },
    }
  );
}

exports.register = async ({ name, email, password }) => {
  const existing = await User.findOne({ email }).lean();
  if (existing) throw ApiError.conflict('Email is already registered');
  const user = await User.create({ name, email, password });
  const { accessToken, refreshToken, refreshJti } = issueTokens(user);
  await persistRefresh(user, refreshJti, refreshToken);
  invalidateUserCache(user._id.toString());
  auditLogger.info('auth.register', { userId: user._id.toString(), email });
  return { user: serializeUser(user), accessToken, refreshToken };
};
exports.login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password +tokenVersion');
  if (!user) {
    auditLogger.warn('auth.login.failed', { email, reason: 'no_user' });
    throw ApiError.unauthorized('Invalid email or password');
  }
  const ok = await user.comparePassword(password);
  if (!ok) {
    auditLogger.warn('auth.login.failed', { email, userId: user._id.toString(), reason: 'bad_password' });
    throw ApiError.unauthorized('Invalid email or password');
  }
  const { accessToken, refreshToken, refreshJti } = issueTokens(user);
  await persistRefresh(user, refreshJti, refreshToken);
  invalidateUserCache(user._id.toString());
  auditLogger.info('auth.login', { userId: user._id.toString(), email });
  return { user: serializeUser(user), accessToken, refreshToken };
};

exports.refresh = async (token) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid refresh token');
  }
  const user = await User.findById(decoded.sub)
    .select('+refreshTokenHash +refreshTokenJti +tokenVersion');
  if (!user) throw ApiError.unauthorized('User not found');
  if (user.tokenVersion !== (decoded.tv ?? 0)) {
    throw ApiError.unauthorized('Refresh token has been revoked');
  }
  if (!user.refreshTokenHash || user.refreshTokenHash !== hashRefresh(token)) {
    throw ApiError.unauthorized('Refresh token has been revoked');
  }

  if (user.changedPasswordAfter(decoded.iat)) {
    throw ApiError.unauthorized('Password recently changed — please log in again');
  }

  const fresh = await User.findById(user._id).select('+refreshTokenJti').lean();
  const currentJti = fresh?.refreshTokenJti || null;
  const isCurrent = currentJti && currentJti === decoded.jti;
  if (!isCurrent) {
    const withinGrace = decoded.iat && (Date.now() / 1000 - decoded.iat) < REFRESH_GRACE_MS / 1000;
    if (!withinGrace) {
      throw ApiError.unauthorized('Refresh token has been revoked');
    }
    const { accessToken, refreshToken } = issueTokens(user);
    return { accessToken, refreshToken };
  }
  const { accessToken, refreshToken, refreshJti } = issueTokens(user);
  const updated = await User.findOneAndUpdate(
    { _id: user._id, refreshTokenJti: currentJti },
    {
      refreshTokenHash: hashRefresh(refreshToken),
      refreshTokenJti: refreshJti,
    },
    { new: false }
  );
  if (!updated) {

  }
  invalidateUserCache(user._id.toString());
  auditLogger.info('auth.refresh', { userId: user._id.toString() });
  return { accessToken, refreshToken };
};
exports.logout = async (user, accessTokenDecoded, accessTokenRaw) => {
  await User.updateOne(
    { _id: user._id },
    {
      $inc: { tokenVersion: 1 },
      $unset: { refreshTokenHash: '', refreshTokenJti: '' },
    }
  );
  invalidateUserCache(user._id.toString());
  if (accessTokenDecoded) {
    try {
      await blacklistToken(accessTokenDecoded, accessTokenRaw);
    } catch (err) {
      const logger = require('../config/logger');
      logger.warn(`Blacklist write failed during logout (non-fatal): ${err.message}`);
    }
  }
  auditLogger.info('auth.logout', { userId: user._id.toString() });
};
exports.me = async (user) => serializeUser(user);