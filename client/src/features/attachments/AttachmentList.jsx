import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { attachmentService } from '../../api/services.js';

export default function AttachmentList({ noteId, onChange }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const load = async () => {
    if (!noteId) return;
    setLoading(true);
    try {
      const r = await attachmentService.list(noteId);
      setItems(r?.data?.items || []);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [noteId]);

  const onUpload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      toast.error('Max 5MB per file');
      return;
    }
    setUploading(true);
    try {
      await attachmentService.upload(noteId, f);
      toast.success('Uploaded');
      await load();
      onChange?.();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this attachment?')) return;
    try {
      await attachmentService.remove(id);
      await load();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  if (!noteId) return null;

  return (
    <div className="attachment-list">
      <div className="attachment-head">
        <h4>Attachments</h4>
        <button
          type="button"
          className="btn ghost small"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? 'Uploading…' : '+ Upload'}
        </button>
        <input
          ref={inputRef}
          type="file"
          onChange={onUpload}
          hidden
          accept="image/*,application/pdf,text/plain"
        />
      </div>
      {loading ? <p className="muted small">Loading…</p> : null}
      {!loading && !items.length ? <p className="muted small">No attachments</p> : null}
      {items.length > 0 && (
        <ul className="attachment-items">
          {items.map((a) => (
            <li key={a._id}>
              <a href={a.url} target="_blank" rel="noreferrer">{a.filename}</a>
              <small className="muted">{(a.size / 1024).toFixed(1)} KB</small>
              <button type="button" className="btn ghost small danger" onClick={() => remove(a._id)}>×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
