import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { apiKeyService } from '../../api/services.js';

export default function ApiKeysManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [label, setLabel] = useState('');
  const [creating, setCreating] = useState(false);
  const [newToken, setNewToken] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await apiKeyService.list();
      setItems(r?.data?.items || []);
    } catch (e) {
      toast.error('Failed to load keys');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    if (!label.trim()) return;
    setCreating(true);
    try {
      const r = await apiKeyService.create({ label: label.trim() });
      const token = r?.data?.token || r?.data?.item?.token;
      if (token) {
        setNewToken(token);
        navigator.clipboard?.writeText(token);
        toast.success('Token created and copied');
      } else {
        toast.success('Token created');
      }
      setLabel('');
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create');
    } finally {
      setCreating(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Revoke this token? Apps using it will lose access.')) return;
    try {
      await apiKeyService.remove(id);
      await load();
      toast.success('Token revoked');
    } catch (e) {
      toast.error('Failed to revoke');
    }
  };

  return (
    <section className="api-keys-manager">
      <header>
        <h3>Personal API tokens</h3>
        <p className="muted small">Use these to access the API from scripts/CI.</p>
      </header>

      <form className="api-key-create" onSubmit={create}>
        <input
          placeholder="Label (e.g. CI bot)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          maxLength={80}
        />
        <button type="submit" className="btn primary small" disabled={creating}>
          {creating ? 'Creating…' : '+ New token'}
        </button>
      </form>

      {newToken && (
        <div className="alert success api-new-token">
          <strong>New token (copy now — shown only once):</strong>
          <code>{newToken}</code>
          <button type="button" className="btn ghost small" onClick={() => setNewToken(null)}>Dismiss</button>
        </div>
      )}

      {loading ? <p className="muted">Loading…</p> : null}
      {!loading && !items.length ? <p className="muted small">No active tokens</p> : null}
      {items.length > 0 && (
        <table className="api-key-table">
          <thead><tr><th>Label</th><th>Scopes</th><th>Created</th><th>Last used</th><th /></tr></thead>
          <tbody>
            {items.map((k) => (
              <tr key={k._id}>
                <td>{k.label}</td>
                <td><small className="muted">{(k.scopes || []).join(', ')}</small></td>
                <td><small className="muted">{new Date(k.createdAt).toLocaleDateString()}</small></td>
                <td><small className="muted">{k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleDateString() : '—'}</small></td>
                <td>
                  <button type="button" className="btn ghost small danger" onClick={() => remove(k._id)}>Revoke</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
