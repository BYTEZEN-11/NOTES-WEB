import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { folderService } from '../../api/services.js';

export default function FolderTree({ selectedFolder, onSelect }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const r = await folderService.list();
      setItems(r?.data?.items || []);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to load folders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const createFolder = async (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    try {
      await folderService.create({ name });
      setNewName('');
      setCreating(false);
      await load();
      toast.success('Folder created');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create folder');
    }
  };

  const removeFolder = async (id) => {
    if (!confirm('Delete this folder? Notes will not be deleted.')) return;
    try {
      await folderService.remove(id);
      if (selectedFolder === id) onSelect?.(null);
      await load();
      toast.success('Folder deleted');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to delete folder');
    }
  };

  return (
    <aside className="folder-tree">
      <div className="folder-tree-head">
        <h4>Folders</h4>
        <button
          type="button"
          className="btn ghost icon small"
          onClick={() => setCreating((v) => !v)}
          aria-label="New folder"
          title="New folder"
        >
          +
        </button>
      </div>

      {creating && (
        <form className="folder-create" onSubmit={createFolder}>
          <input
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Folder name"
            maxLength={80}
          />
          <button type="submit" className="btn primary small">Add</button>
        </form>
      )}

      {loading ? (
        <p className="muted small">Loading…</p>
      ) : (
        <ul className="folder-list">
          <li>
            <button
              type="button"
              className={'folder-item' + (!selectedFolder ? ' active' : '')}
              onClick={() => onSelect?.(null)}
            >
              📋 All notes
            </button>
          </li>
          {items.map((f) => (
            <li key={f._id}>
              <button
                type="button"
                className={'folder-item' + (selectedFolder === f._id ? ' active' : '')}
                onClick={() => onSelect?.(f._id)}
                title={f.name}
              >
                📁 {f.name}
              </button>
              <button
                type="button"
                className="folder-del"
                onClick={() => removeFolder(f._id)}
                aria-label={`Delete ${f.name}`}
                title="Delete folder"
              >
                ×
              </button>
            </li>
          ))}
          {!items.length && !creating ? (
            <li className="muted small">No folders yet</li>
          ) : null}
        </ul>
      )}
    </aside>
  );
}
