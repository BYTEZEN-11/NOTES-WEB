import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { webhookService } from '../../api/services.js';

const EVENTS = ['note.create', 'note.update', 'note.delete', 'share.create', 'version.create'];

export default function WebhooksManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState('');
  const [selectedEvents, setSelectedEvents] = useState(['note.create']);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await webhookService.list();
      setItems(r?.data?.items || []);
    } catch (e) {
      toast.error('Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggle = (ev) => {
    setSelectedEvents((prev) => (prev.includes(ev) ? prev.filter((x) => x !== ev) : [...prev, ev]));
  };

  const create = async (e) => {
    e.preventDefault();
    if (!url.trim() || !selectedEvents.length) return;
    setCreating(true);
    try {
      await webhookService.create({ url: url.trim(), events: selectedEvents });
      toast.success('Webhook created');
      setUrl('');
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    } finally {
      setCreating(false);
    }
  };

  const test = async (id) => {
    try {
      const r = await webhookService.test(id);
      toast.success(`Test fired (${r?.data?.status || 'sent'})`);
    } catch (e) {
      toast.error('Test failed');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this webhook?')) return;
    try {
      await webhookService.remove(id);
      await load();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  return (
    <section className="webhooks-manager">
      <header>
        <h3>Webhooks</h3>
        <p className="muted small">Trigger HTTP requests on app events.</p>
      </header>

      <form className="webhook-create" onSubmit={create}>
        <input
          type="url"
          placeholder="https://example.com/webhook"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
        <fieldset className="webhook-events">
          <legend>Events</legend>
          {EVENTS.map((ev) => (
            <label key={ev} className="check">
              <input type="checkbox" checked={selectedEvents.includes(ev)} onChange={() => toggle(ev)} />
              {ev}
            </label>
          ))}
        </fieldset>
        <button type="submit" className="btn primary small" disabled={creating}>
          {creating ? 'Creating…' : '+ Add webhook'}
        </button>
      </form>

      {loading ? <p className="muted">Loading…</p> : null}
      {!loading && !items.length ? <p className="muted small">No webhooks</p> : null}
      {items.length > 0 && (
        <ul className="webhook-list">
          {items.map((w) => (
            <li key={w._id}>
              <div className="webhook-info">
                <code>{w.url}</code>
                <small className="muted">{(w.events || []).join(', ')}</small>
              </div>
              <div className="webhook-actions">
                <button type="button" className="btn ghost small" onClick={() => test(w._id)}>Test</button>
                <button type="button" className="btn ghost small danger" onClick={() => remove(w._id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
