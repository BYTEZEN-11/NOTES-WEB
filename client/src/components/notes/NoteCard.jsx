import { memo, useState, useCallback } from 'react';
import { useNotes } from '../../context/NotesContext.jsx';
import { getColor } from '../../utils/colors.js';
import { formatDate, truncate } from '../../utils/format.js';
import toast from 'react-hot-toast';
import ConfirmDialog from '../common/ConfirmDialog.jsx';

function NoteCard({ note, onEdit }) {
  const { togglePin, removeNote } = useNotes();
  const color = getColor(note.color);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const onPin = useCallback(async () => {
    try {
      await togglePin(note._id, !note.isPinned);
      toast.success(note.isPinned ? '📍 Unpinned' : '📌 Pinned!', {
        icon: note.isPinned ? '📍' : '📌',
        style: {
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          color: '#fff',
        },
      });
    } catch {
      toast.error('Failed to pin note');
    }
  }, [togglePin, note._id, note.isPinned]);

  const onDelete = useCallback(async () => {
    try {
      await removeNote(note._id);
      toast.success('🗑️ Note deleted', {
        icon: '✓',
        style: {
          background: 'linear-gradient(135deg, #eb3349, #f45c43)',
          color: '#fff',
        },
      });
    } catch {
      toast.error('Failed to delete note');
    } finally {
      setConfirmOpen(false);
    }
  }, [removeNote, note._id]);

  const gradientStyle = {
    background: `linear-gradient(135deg, ${color.bg}dd 0%, ${color.bg}f0 100%)`,
  };

  return (
    <>
      <article 
        className="note-card" 
        style={gradientStyle}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div 
          className="note-color-stripe" 
          style={{ 
            background: `linear-gradient(90deg, ${color.bg} 0%, transparent 100%)`,
          }}
        />
        
        <header className="note-card-head">
          <h3 className="note-title">{truncate(note.title, 80)}</h3>
          <button
            className={'icon-btn pin ' + (note.isPinned ? 'on' : '')}
            aria-pressed={note.isPinned}
            aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
            onClick={onPin}
            title={note.isPinned ? 'Unpin' : 'Pin'}
          >
            {note.isPinned ? '📌' : '📍'}
          </button>
        </header>

        <p className="note-content">{truncate(note.content, 240)}</p>

        {note.tags?.length > 0 && (
          <div className="note-tags">
            {note.tags.slice(0, 6).map((t, idx) => (
              <span 
                className="tag" 
                key={t}
                style={{
                  animationDelay: `${idx * 0.05}s`,
                }}
              >
                #{t}
              </span>
            ))}
            {note.tags.length > 6 && (
              <span className="tag tag-overflow">+{note.tags.length - 6}</span>
            )}
          </div>
        )}

        <footer className="note-meta">
          <span className="note-date" title={note.updatedAt}>
            🕐 {formatDate(note.updatedAt)}
          </span>
          <div className="note-actions">
            <button 
              className="btn ghost small" 
              onClick={() => onEdit(note)}
              style={{ opacity: isHovered ? 1 : 0 }}
            >
              ✏️ Edit
            </button>
            <button 
              className="btn ghost small danger" 
              onClick={() => setConfirmOpen(true)}
              style={{ opacity: isHovered ? 1 : 0 }}
            >
              🗑️ Delete
            </button>
          </div>
        </footer>
      </article>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete note?"
        message="This note will be permanently removed."
        confirmText="Delete"
        cancelText="Cancel"
        destructive
        onCancel={() => setConfirmOpen(false)}
        onConfirm={onDelete}
      />
    </>
  );
}

export default memo(NoteCard, (prev, next) =>
  prev.note === next.note && prev.onEdit === next.onEdit
);