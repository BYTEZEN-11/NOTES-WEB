import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { savedSearchService } from '../../api/services.js';

export default function SavedSearchesMenu({ onApply }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const r = await savedSearchService.list();
      setItems(r?.data?.items || []);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && !items.length) load();
  }, [open]);

  const save = async (e) => {
    e.preventDefault();
    const n = name.trim();
    const q = query.trim();
    if (!n || !q) return;
    try {
      await savedSearchService.create({ name: n, query: { q } });
      toast.success('Search saved');
      setName('');
      setQuery('');
      setCreating(false);
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save');
    }
  };

  const apply = (it) => {
    const q = it.query?.q || '';
    onApply?.({ search: q });
    setOpen(false);
    toast.success(`Applied "${it.name}"`);
  };

  const remove = async (id) => {
    try {
      await savedSearchService.remove(id);
      await load();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="saved-searches">
      <button
        type="button"
        className="btn ghost small"
        onClick={() => setOpen((v) => !v)}
        title="Saved searches"
      >
        ⭐ Saved
      </button>
      {open && (
        <div className="saved-searches-pop" role="menu">
          <header className="modal-head">
            <h4>Saved searches</h4>
            <button type="button" className="btn ghost icon" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </header>
          <div className="saved-searches-body">
            {loading ? <p className="muted small">Loading…</p> : null}
            {!loading && !items.length ? <p className="muted small">No saved searches</p> : null}
            <ul className="saved-list">
              {items.map((it) => (
                <li key={it._id}>
                  <button type="button" className="saved-item" onClick={() => apply(it)}>
                    <strong>{it.name}</strong>
                    <span className="muted small">{it.query?.q}</span>
                  </button>
                  <button type="button" className="saved-del" onClick={() => remove(it._id)} aria-label={`Delete ${it.name}`}>×</button>
                </li>
              ))}
            </ul>
            <button type="button" className="btn ghost small" onClick={() => setCreating((v) => !v)}>
              + Save current search
            </button>
            {creating && (
              <form className="saved-form" onSubmit={save}>
                <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
                <input placeholder="Query text" value={query} onChange={(e) => setQuery(e.target.value)} />
                <button type="submit" className="btn primary small">Save</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
