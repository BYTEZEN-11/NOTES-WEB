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
  observability: true,
});

const buildTime = {};
if (typeof import.meta !== 'undefined' && import.meta.env) {
  for (const k of Object.keys(import.meta.env)) {
    const m = /^VITE_FEATURE_(.+)$/.exec(k);
    if (!m) continue;
    const name = m[1].toLowerCase().replace(/_/g, '-');
    buildTime[name] = String(import.meta.env[k]).toLowerCase() !== 'false';
  }
}

const runtime = {};

function parse(v) {
  if (v == null) return undefined;
  const s = String(v).trim().toLowerCase();
  if (['1', 'true', 'yes', 'on'].includes(s)) return true;
  if (['0', 'false', 'no', 'off'].includes(s)) return false;
  return undefined;
}

export function isEnabled(name) {
  if (Object.prototype.hasOwnProperty.call(runtime, name)) return runtime[name];
  const env = parse(import.meta?.env?.[`VITE_FEATURE_${name.toUpperCase().replace(/-/g, '_')}`]);
  if (env !== undefined) return env;
  if (buildTime[name] !== undefined) return buildTime[name];
  return DEFAULTS[name] !== false;
}

export function setFlag(name, value) {
  runtime[name] = Boolean(value);
}

export function mergeFlags(flags) {
  if (!Array.isArray(flags)) return;
  for (const f of flags) {
    if (f && typeof f.name === 'string') runtime[f.name] = !!f.enabled;
  }
}

export function listFlags() {
  const names = new Set([
    ...Object.keys(DEFAULTS),
    ...Object.keys(buildTime),
    ...Object.keys(runtime),
  ]);
  return Array.from(names).map((name) => ({ name, enabled: isEnabled(name) }));
}

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client.js';

const FlagsContext = createContext(null);

export function FeatureFlagProvider({ children }) {
  const [ready, setReady] = useState(false);
  const refresh = useCallback(async () => {
    if (!isEnabled('core')) { setReady(true); return; }
    try {
      const { data } = await api.get('/core/features');
      if (data?.data?.flags) mergeFlags(data.data.flags);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  return (
    <FlagsContext.Provider value={{ isEnabled, ready, refresh, setFlag, listFlags }}>
      {children}
    </FlagsContext.Provider>
  );
}

export function useFeatureFlags() {
  const ctx = useContext(FlagsContext);
  if (!ctx) return { isEnabled, ready: true, refresh: () => {}, setFlag, listFlags };
  return ctx;
}

export function useFeatureFlag(name) {
  const ctx = useContext(FlagsContext);
  const local = isEnabled(name);
  if (!ctx) return local;
  return ctx.isEnabled(name);
}

export function FeatureFlag({ name, children, fallback = null }) {
  const ctx = useContext(FlagsContext);
  const enabled = ctx ? ctx.isEnabled(name) : isEnabled(name);
  if (!enabled) return fallback;
  return children;
}