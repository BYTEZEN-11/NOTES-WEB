import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { reminderService } from '../../api/services.js';

export default function ReminderBell() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await reminderService.upcoming();
      setItems(r?.data?.items || []);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) load();
  }, [open]);

  const clear = async (noteId) => {
    try {
      await reminderService.clear(noteId);
      await load();
      toast.success('Reminder cleared');
    } catch (e) {
      toast.error('Failed to clear reminder');
    }
  };

  const upcoming = items.filter((r) => r.reminderAt && new Date(r.reminderAt) > new Date());
  const overdue = items.filter((r) => r.reminderAt && new Date(r.reminderAt) <= new Date());

  return (
    <div className="reminder-bell">
      <button
        type="button"
        className="btn ghost icon"
        onClick={() => setOpen((v) => !v)}
        aria-label="Reminders"
        title="Reminders"
      >
        🔔 {upcoming.length > 0 ? <span className="badge">{upcoming.length}</span> : null}
      </button>
      {open && (
        <div className="reminder-pop" role="menu">
          <header className="modal-head">
            <h4>Reminders</h4>
            <button type="button" className="btn ghost icon" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </header>
          <div className="reminder-body">
            {loading ? <p className="muted small">Loading…</p> : null}
            {!loading && !items.length ? <p className="muted small">No reminders</p> : null}
            {overdue.length > 0 && (
              <>
                <h5 className="reminder-section-label">Overdue</h5>
                <ul className="reminder-list">
                  {overdue.map((r) => (
                    <li key={r.noteId} className="reminder-item overdue">
                      <span>{r.title || r.noteId}</span>
                      <small>{new Date(r.reminderAt).toLocaleString()}</small>
                      <button type="button" className="btn ghost small" onClick={() => clear(r.noteId)}>Clear</button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {upcoming.length > 0 && (
              <>
                <h5 className="reminder-section-label">Upcoming</h5>
                <ul className="reminder-list">
                  {upcoming.map((r) => (
                    <li key={r.noteId} className="reminder-item">
                      <span>{r.title || r.noteId}</span>
                      <small>{new Date(r.reminderAt).toLocaleString()}</small>
                      <button type="button" className="btn ghost small" onClick={() => clear(r.noteId)}>Clear</button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
