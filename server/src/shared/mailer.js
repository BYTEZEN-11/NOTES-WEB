'use strict';

const { tryRequire } = require('./optional');
const logger = require('../config/logger');

let transporter = null;

function init() {
  if (transporter) return transporter;
  const nodemailer = tryRequire('nodemailer');
  if (!nodemailer) {
    logger.warn('nodemailer not installed — mailer unavailable');
    return null;
  }
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host) {
    logger.warn('SMTP_HOST not set — mailer disabled');
    return null;
  }
  try {
    transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: user ? { user, pass } : undefined });
    return transporter;
  } catch (err) {
    logger.warn('mailer init failed:', err.message);
    return null;
  }
}

async function send({ to, subject, html, text }) {
  const t = init();
  if (!t) return { skipped: true };
  const from = process.env.EMAIL_FROM || 'no-reply@notes.app';
  try {
    const info = await t.sendMail({ from, to, subject, html, text });
    return { ok: true, id: info.messageId };
  } catch (err) {
    logger.warn('mail send failed:', err.message);
    return { ok: false, error: err.message };
  }
}

module.exports = { init, send };