import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/client.js';

export default function PublicShare() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await api.get(`/shares/public/${slug}`);
        setData(r?.data?.data || null);
      } catch (e) { setErr(e.response?.data?.message || 'Share not found'); }
    })();
  }, [slug]);

  if (err) return <div className="auth-shell"><div className="auth-card"><h2>Not found</h2><p>{err}</p></div></div>;
  if (!data) return <div className="auth-shell"><div className="auth-card"><p>Loading…</p></div></div>;
  const { note } = data;

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h2>{note.title}</h2>
        <p style={{ whiteSpace: 'pre-wrap' }}>{note.content}</p>
        {note.tags?.length ? <div className="note-tags">{note.tags.map((t) => <span key={t} className="tag">#{t}</span>)}</div> : null}
        <p className="muted">Read-only shared note · permission: {data.permission}</p>
      </div>
    </div>
  );
}