import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { shareService } from '../../api/services.js';

export default function ShareDialog({ noteId, onClose }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [permission, setPermission] = useState('view');
  const [creating, setCreating] = useState(false);

  const load = async () => {
    if (!noteId) return;
    setLoading(true);
    try {
      const r = await shareService.list(noteId);
      setItems(r?.data?.items || []);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [noteId]);

  const create = async () => {
    setCreating(true);
    try {
      await shareService.create(noteId, { permission });
      toast.success('Share link created');
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create share');
    } finally {
      setCreating(false);
    }
  };

  const remove = async (id) => {
    try {
      await shareService.remove(id);
      await load();
    } catch (e) {
      toast.error('Failed to revoke');
    }
  };

  const copy = (slug) => {
    const url = `${window.location.origin}/share/${slug}`;
    navigator.clipboard?.writeText(url);
    toast.success('Link copied');
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal share-dialog" onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <h2>Share note</h2>
          <button type="button" className="btn ghost icon" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="modal-body">
          <div className="share-create">
            <label>Permission</label>
            <select value={permission} onChange={(e) => setPermission(e.target.value)}>
              <option value="view">View only</option>
              <option value="edit">View + edit</option>
            </select>
            <button type="button" className="btn primary small" onClick={create} disabled={creating}>
              {creating ? 'Creating…' : 'Create link'}
            </button>
          </div>
          <h4>Active links</h4>
          {loading ? <p className="muted small">Loading…</p> : null}
          {!loading && !items.length ? <p className="muted small">No active links</p> : null}
          <ul className="share-list">
            {items.map((s) => (
              <li key={s._id}>
                <code className="share-slug">/share/{s.slug}</code>
                <small className="muted">{s.permission} · {s.visits || 0} visits</small>
                <button type="button" className="btn ghost small" onClick={() => copy(s.slug)}>Copy</button>
                <button type="button" className="btn ghost small danger" onClick={() => remove(s._id)}>Revoke</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
