'use strict';

exports.serializeUser = (user) => {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.refreshTokenHash;
  delete obj.refreshTokenJti;
  delete obj.tokenVersion;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  delete obj.__v;
  if (obj._id) obj._id = obj._id.toString();
  return obj;
};
