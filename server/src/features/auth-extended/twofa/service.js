'use strict';

const User = require('../../../models/User.model');
const ApiError = require('../../../utils/ApiError');
const { tryRequire } = require('../../../shared/optional');

let speakeasy = null;
let qrcode = null;

function load() {
  if (speakeasy && qrcode) return { speakeasy, qrcode };
  speakeasy = tryRequire('speakeasy');
  qrcode = tryRequire('qrcode');
  return { speakeasy, qrcode };
}

exports.setup = async (userId) => {
  const { speakeasy: sp, qrcode: qr } = load();
  if (!sp || !qr) throw ApiError.notImplemented('2FA requires speakeasy + qrcode');
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  const secret = sp.generateSecret({ name: `NotesApp:${user.email}`, length: 20 });
  user.twofaSecret = secret.base32;
  user.twofaEnabled = false;
  await user.save();
  const otpauth = secret.otpauth_url;
  const qrDataUrl = await qr.toDataURL(otpauth);
  return { otpauth, qrDataUrl };
};

exports.verify = async (userId, code) => {
  const { speakeasy: sp } = load();
  if (!sp) throw ApiError.notImplemented('2FA requires speakeasy');
  const user = await User.findById(userId).select('+twofaSecret');
  if (!user) throw ApiError.notFound('User not found');
  if (!user.twofaSecret) throw ApiError.badRequest('2FA not set up');
  const ok = sp.totp.verify({ secret: user.twofaSecret, encoding: 'base32', token: String(code) });
  if (!ok) throw ApiError.badRequest('Invalid code');
  if (!user.twofaEnabled) {
    user.twofaEnabled = true;
    await user.save();
  }
  return { enabled: true };
};

exports.disable = async (userId, code) => {
  const { speakeasy: sp } = load();
  if (!sp) throw ApiError.notImplemented('2FA requires speakeasy');
  const user = await User.findById(userId).select('+twofaSecret');
  if (!user) throw ApiError.notFound('User not found');
  if (user.twofaSecret && user.twofaEnabled) {
    const ok = sp.totp.verify({ secret: user.twofaSecret, encoding: 'base32', token: String(code) });
    if (!ok) throw ApiError.badRequest('Invalid code');
  }
  user.twofaSecret = null;
  user.twofaEnabled = false;
  await user.save();
  return { enabled: false };
};

exports.isEnabled = async (userId) => {
  const user = await User.findById(userId);
  return !!(user && user.twofaEnabled);
};