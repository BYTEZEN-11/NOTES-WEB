import { useEffect } from 'react';

const HANDLERS = new Map();

function normalizeKey(combo) {
  return String(combo)
    .toLowerCase()
    .split('+')
    .map((k) => k.trim())
    .sort()
    .join('+');
}

function eventKey(e) {
  const parts = [];
  if (e.ctrlKey) parts.push('ctrl');
  if (e.metaKey) parts.push('meta');
  if (e.altKey) parts.push('alt');
  if (e.shiftKey) parts.push('shift');
  parts.push(e.key.toLowerCase());
  return parts.sort().join('+');
}

function onKeyDown(e) {
  const k = eventKey(e);
  const handler = HANDLERS.get(k) || HANDLERS.get(normalizeKey(k));
  if (handler) {
    try { handler(e); } catch {}
  }
}

let bound = false;
function bind() {
  if (bound || typeof window === 'undefined') return;
  window.addEventListener('keydown', onKeyDown);
  bound = true;
}

export function useHotkey(combo, handler, opts = {}) {
  useEffect(() => {
    bind();
    const key = normalizeKey(combo);
    HANDLERS.set(key, (e) => {
      if (opts.preventDefault !== false) e.preventDefault();
      handler(e);
    });
    return () => { HANDLERS.delete(key); };
  }, [combo, handler]);
}

export default useHotkey;