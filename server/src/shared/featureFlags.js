'use strict';

const DEFAULTS = Object.freeze({
  core: true,
  folders: true,
  sharing: true,
  reminders: true,
  attachments: true,
  versions: true,
  trash: true,
  markdown: true,
  'export-import': true,
  'theme-shortcuts': true,
  'advanced-filters': true,
  'audit-profile': true,
  'auth-extended': true,
  templates: true,
  realtime: true,
  'pwa-i18n': true,
  virtualization: true,
  e2ee: true,
  'api-keys': true,
  webhooks: true,
  'analytics-admin': true,
  'ci-cd': true,
  observability: true,
});

const runtime = {};

function envKey(name) {
  return `FEATURE_${String(name).toUpperCase().replace(/-/g, '_')}`;
}

function parseBool(v) {
  if (v == null) return undefined;
  const s = String(v).trim().toLowerCase();
  if (s === '1' || s === 'true' || s === 'yes' || s === 'on') return true;
  if (s === '0' || s === 'false' || s === 'no' || s === 'off') return false;
  return undefined;
}

function isEnabled(name) {
  if (Object.prototype.hasOwnProperty.call(runtime, name)) return runtime[name];
  const env = parseBool(process.env[envKey(name)]);
  if (env !== undefined) return env;
  return DEFAULTS[name] !== false;
}

function setFlag(name, value) {
  runtime[name] = Boolean(value);
}

function listFlags() {
  const names = new Set([
    ...Object.keys(DEFAULTS),
    ...Object.keys(runtime),
    ...Object.keys(process.env).map((k) => k.replace(/^FEATURE_/, '').toLowerCase().replace(/_/g, '-')),
  ]);
  return Array.from(names)
    .filter((n) => /^[a-z][a-z0-9-]*$/.test(n))
    .map((name) => ({ name, enabled: isEnabled(name) }));
}

module.exports = { isEnabled, setFlag, listFlags, DEFAULTS };