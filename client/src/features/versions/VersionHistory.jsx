import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { versionService } from '../../api/services.js';

export default function VersionHistory({ noteId, onRestore }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!noteId) return;
    setLoading(true);
    try {
      const r = await versionService.list(noteId);
      setItems(r?.data?.items || []);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && noteId) load();
  }, [open, noteId]);

  const restore = async (id) => {
    if (!confirm('Restore this version? Current content will become a new version.')) return;
    try {
      await versionService.restore(id);
      toast.success('Version restored');
      setOpen(false);
      onRestore?.();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Restore failed');
    }
  };

  if (!noteId) return null;

  return (
    <div className="version-history">
      <button
        type="button"
        className="btn ghost small"
        onClick={() => setOpen((v) => !v)}
        title="Version history"
      >
        🕘 Versions
      </button>
      {open && (
        <div className="version-pop" role="dialog">
          <header className="modal-head">
            <h4>Version history</h4>
            <button type="button" className="btn ghost icon" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </header>
          <div className="version-body">
            {loading ? <p className="muted small">Loading…</p> : null}
            {!loading && !items.length ? <p className="muted small">No versions yet — edit the note to create one</p> : null}
            <ul className="version-list">
              {items.map((v) => (
                <li key={v._id}>
                  <div>
                    <strong>{v.title}</strong>
                    <small className="muted">{new Date(v.createdAt).toLocaleString()}</small>
                  </div>
                  <p className="muted small">{String(v.content || '').slice(0, 100)}…</p>
                  <button type="button" className="btn ghost small" onClick={() => restore(v._id)}>
                    Restore
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
