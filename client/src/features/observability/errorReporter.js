import api from '../../api/client.js';

export function initErrorReporter() {
  if (typeof window === 'undefined') return;
  window.addEventListener('error', (e) => {
    try {
      api.post('/errors', {
        message: e?.error?.message || e?.message || 'unknown',
        stack: e?.error?.stack || null,
        source: 'window.error',
      }).catch(() => {});
    } catch {}
  });
  window.addEventListener('unhandledrejection', (e) => {
    try {
      api.post('/errors', {
        message: e?.reason?.message || String(e?.reason || 'unknown'),
        stack: e?.reason?.stack || null,
        source: 'unhandledrejection',
      }).catch(() => {});
    } catch {}
  });
}

export default initErrorReporter;