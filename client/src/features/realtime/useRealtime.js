import { useEffect, useRef } from 'react';
import { getAccessToken } from '../../api/client.js';

export function useRealtime(onEvent) {
  const ref = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('EventSource' in window)) return undefined;
    const url = '/api/v1/realtime/snapshot';
    const es = new EventSource(url);
    ref.current = es;
    const handler = (e) => {
      try { onEvent?.(e.type, JSON.parse(e.data || '{}')); } catch {}
    };
    es.addEventListener('note:upsert', handler);
    es.addEventListener('note:delete', handler);
    es.onerror = () => { /* silent reconnect */ };
    return () => { es.close(); };
  }, [onEvent]);
}

export default useRealtime;