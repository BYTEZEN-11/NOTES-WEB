import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { templateService } from '../../api/services.js';

export default function TemplatePicker({ onPick, onClose }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await templateService.list();
        if (!cancelled) setItems(r?.data?.items || []);
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const seedDefaults = async () => {
    try {
      await templateService.seed();
      const r = await templateService.list();
      setItems(r?.data?.items || []);
      toast.success('Templates seeded');
    } catch {
      toast.error('Failed to seed templates');
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal template-picker" onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <h2>Pick a template</h2>
          <button type="button" className="btn ghost icon" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="modal-body">
          {loading ? <p className="muted">Loading…</p> : null}
          {!loading && !items.length && (
            <div className="empty-state">
              <p className="muted">No templates yet.</p>
              <button className="btn primary small" onClick={seedDefaults}>Seed defaults</button>
            </div>
          )}
          <ul className="template-list">
            {items.map((t) => (
              <li key={t._id}>
                <button type="button" className="template-item" onClick={() => onPick(t)}>
                  <strong>{t.name}</strong>
                  <span className="muted">{String(t.body || '').slice(0, 80)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}