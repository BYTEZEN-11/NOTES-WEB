import { useEffect, useState } from 'react';
import { useNotes } from '../../context/NotesContext.jsx';
import { NOTE_COLORS } from '../../utils/colors.js';
import toast from 'react-hot-toast';
import MarkdownEditor from '../../features/markdown/MarkdownEditor.jsx';
import ShareDialog from '../../features/sharing/ShareDialog.jsx';
import E2EEToggle from '../../features/e2ee/E2EEToggle.jsx';
import AttachmentList from '../../features/attachments/AttachmentList.jsx';
import VersionHistory from '../../features/versions/VersionHistory.jsx';
import { reminderService } from '../../api/services.js';
import { FeatureFlag } from '../../shared/featureFlags.jsx';

const EMPTY = { title: '', content: '', color: 'default', isPinned: false, tags: [] };

function ReminderPicker({ noteId, onChange }) {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);

  const set = async () => {
    if (!value) return;
    setBusy(true);
    try {
      await reminderService.set(noteId, new Date(value).toISOString());
      toast.success('Reminder set');
      setValue('');
      onChange?.();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    } finally {
      setBusy(false);
    }
  };

  const clear = async () => {
    try {
      await reminderService.clear(noteId);
      toast.success('Reminder cleared');
      onChange?.();
    } catch (e) {
      toast.error('Failed');
    }
  };

  if (!noteId) return null;

  return (
    <div className="reminder-picker">
      <input
        type="datetime-local"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button type="button" className="btn ghost small" onClick={set} disabled={busy || !value}>
        {busy ? 'Setting…' : 'Set reminder'}
      </button>
      <button type="button" className="btn ghost small danger" onClick={clear}>
        Clear
      </button>
    </div>
  );
}

export default function NoteEditor({ note, onClose, colors, onSaved }) {
  const { createNote, updateNote } = useNotes();
  const isEdit = Boolean(note?._id);
  const [form, setForm] = useState(() =>
    isEdit ? { ...EMPTY, ...note, tags: note.tags || [] } : EMPTY
  );
  const [tagInput, setTagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [markdown, setMarkdown] = useState(false);
  const [e2eeEnabled, setE2eeEnabled] = useState(!!note?.e2eeEnabled);
  const [shareOpen, setShareOpen] = useState(false);
  const [folderId, setFolderId] = useState(note?.folder || null);
  const [folders, setFolders] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch('/api/v1/folders', { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}` } });
        if (r.ok) {
          const data = await r.json();
          if (!cancelled) setFolders(data?.data?.items || []);
        }
      } catch {
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const palette = colors?.length ? colors : NOTE_COLORS.map((c) => c.id);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, submitting]);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/^#/, '');
    if (!t) return;
    if (form.tags.includes(t)) { setTagInput(''); return; }
    if (form.tags.length >= 20) { toast.error('Max 20 tags'); return; }
    setForm((f) => ({ ...f, tags: [...f.tags, t] }));
    setTagInput('');
  };

  const removeTag = (t) => setForm((f) => ({ ...f, tags: f.tags.filter((x) => x !== t) }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        e2eeEnabled,
        folder: folderId || null,
      };
      if (isEdit) {
        await updateNote(note._id, payload, note.updatedAt);
        toast.success('Note updated');
      } else {
        await createNote(payload);
        toast.success('Note created');
      }
      onSaved?.();
      onClose();
    } catch (err) {
      const status = err.response?.status;
      const details = err.response?.data?.details;
      if (status === 409) {
        const msg = err.response?.data?.message || 'This note was modified elsewhere. Please reload and try again.';
        setError(msg);
        toast.error('Conflict: note changed elsewhere');
      } else if (Array.isArray(details)) {
        setError(details.map((d) => d.message).join(', '));
      } else {
        setError(err.response?.data?.message || 'Save failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
        <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={onSubmit}>
          <header className="modal-head">
            <h2>{isEdit ? 'Edit note' : 'New note'}</h2>
            <div className="modal-head-actions">
              <FeatureFlag name="markdown">
                <button
                  type="button"
                  className={'btn ghost small ' + (markdown ? 'on' : '')}
                  onClick={() => setMarkdown((v) => !v)}
                  title="Toggle markdown editor"
                >
                  MD
                </button>
              </FeatureFlag>
              <FeatureFlag name="sharing">
                {isEdit ? (
                  <button
                    type="button"
                    className="btn ghost small"
                    onClick={() => setShareOpen(true)}
                    title="Share note"
                  >
                    🔗 Share
                  </button>
                ) : null}
              </FeatureFlag>
              <button type="button" className="btn ghost icon" onClick={onClose} aria-label="Close">×</button>
            </div>
          </header>

          {error && <div className="alert error">{error}</div>}

          <div className="modal-body">
            <input
              className="note-title-input"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              maxLength={200}
              required
              autoFocus
            />

            <FeatureFlag name="markdown">
              {markdown ? (
                <MarkdownEditor
                  value={form.content}
                  onChange={(v) => setField('content', v)}
                />
              ) : (
                <textarea
                  className="note-content-input"
                  placeholder="Take a note… (supports markdown)"
                  value={form.content}
                  onChange={(e) => setField('content', e.target.value)}
                  maxLength={20000}
                  rows={10}
                />
              )}
            </FeatureFlag>
            {!markdown || !markdown ? (
              <FeatureFlag name="markdown">
                <></>
              </FeatureFlag>
            ) : null}
            {!(typeof window !== 'undefined' && window.localStorage) ? null : null}

            <div className="color-picker" role="radiogroup" aria-label="Color">
              {palette.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={'color-swatch ' + (form.color === c ? 'on' : '')}
                  style={{ background: (NOTE_COLORS.find((x) => x.id === c) || NOTE_COLORS[0]).bg }}
                  onClick={() => setField('color', c)}
                  aria-label={`Color ${c}`}
                  aria-checked={form.color === c}
                  role="radio"
                />
              ))}
            </div>

            <div className="form-row">
              <label className="check">
                <input
                  type="checkbox"
                  checked={form.isPinned}
                  onChange={(e) => setField('isPinned', e.target.checked)}
                />
                Pin to top
              </label>
            </div>

            {folders.length > 0 && (
              <div className="form-row">
                <label>Folder
                  <select value={folderId || ''} onChange={(e) => setFolderId(e.target.value || null)}>
                    <option value="">No folder</option>
                    {folders.map((f) => (
                      <option key={f._id} value={f._id}>{f.name}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}

            <div className="form-row">
              <label>Tags</label>
              <div className="tag-input-row">
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="Add tag and press Enter"
                  maxLength={30}
                />
                <button type="button" className="btn ghost small" onClick={addTag}>Add</button>
              </div>
              <div className="note-tags">
                {form.tags.map((t) => (
                  <span className="tag" key={t}>
                    #{t}
                    <button type="button" className="tag-x" onClick={() => removeTag(t)} aria-label={`Remove ${t}`}>×</button>
                  </span>
                ))}
              </div>
            </div>

            <FeatureFlag name="e2ee">
              <E2EEToggle
                enabled={e2eeEnabled}
                onToggle={(v) => setE2eeEnabled(v)}
                value={form.content}
                onChange={(v) => setField('content', v)}
              />
            </FeatureFlag>

            <FeatureFlag name="reminders">
              <ReminderPicker noteId={note?._id} />
            </FeatureFlag>

            <FeatureFlag name="attachments">
              {isEdit && <AttachmentList noteId={note._id} />}
            </FeatureFlag>

            <FeatureFlag name="versions">
              {isEdit && <VersionHistory noteId={note._id} onRestore={onSaved} />}
            </FeatureFlag>
          </div>

          <footer className="modal-foot">
            <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary" disabled={submitting}>
              {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create note'}
            </button>
          </footer>
        </form>
      </div>

      <FeatureFlag name="sharing">
        {shareOpen && <ShareDialog noteId={note._id} onClose={() => setShareOpen(false)} />}
      </FeatureFlag>
    </>
  );
}
