import { useState } from 'react';
import NoteCard from './NoteCard.jsx';
import VirtualNoteList from '../../features/virtualization/VirtualNoteList.jsx';
import { useNotes, useNotesActions } from '../../context/NotesContext.jsx';
import { FeatureFlag } from '../../shared/featureFlags.jsx';

const VIRT_THRESHOLD = 25;

export default function NoteList({ notes, loading, pagination, onEdit, onRefresh }) {
  const { selected } = useNotes();
  const { setSelected, clearSelected, bulkDelete, bulkPin } = useNotesActions();
  const [mode, setMode] = useState(false);

  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner" aria-label="Loading" />
        <p className="muted">Loading notes…</p>
      </div>
    );
  }

  if (!notes?.length) {
    return (
      <div className="empty-state">
        <h3>No notes found</h3>
        <p className="muted">Try clearing filters or creating a new note.</p>
      </div>
    );
  }

  const pinned = [];
  const others = [];
  for (const n of notes) (n.isPinned ? pinned : others).push(n);

  const renderCard = (n) => (
    <div className="note-card-wrap" key={n._id}>
      {mode && (
        <label className="note-select">
          <input
            type="checkbox"
            checked={selected.includes(n._id)}
            onChange={(e) => {
              if (e.target.checked) setSelected([...selected, n._id]);
              else setSelected(selected.filter((id) => id !== n._id));
            }}
          />
        </label>
      )}
      <NoteCard note={n} onEdit={onEdit} />
    </div>
  );

  const useVirt = notes.length >= VIRT_THRESHOLD;

  return (
    <>
      <div className="notes-mode-bar">
        <label className="check small">
          <input
            type="checkbox"
            checked={mode}
            onChange={(e) => {
              setMode(e.target.checked);
              if (!e.target.checked) clearSelected();
            }}
          />
          Select multiple
        </label>
      </div>

      {mode && selected.length > 0 && (
        <div className="bulk-bar">
          <span className="muted small">{selected.length} selected</span>
          <button className="btn ghost small" onClick={async () => { await bulkPin(true); onRefresh?.(); }}>📌 Pin</button>
          <button className="btn ghost small" onClick={async () => { await bulkPin(false); onRefresh?.(); }}>📌 Unpin</button>
          <button className="btn ghost small danger" onClick={async () => { await bulkDelete(); onRefresh?.(); }}>🗑 Delete</button>
          <button className="btn ghost small" onClick={clearSelected}>Clear</button>
        </div>
      )}

      {pinned.length > 0 && (
        <section className="notes-section">
          <h4 className="section-label">📌 Pinned</h4>
          {useVirt ? (
            <FeatureFlag name="virtualization">
              <VirtualNoteList items={pinned} renderItem={renderCard} estimateSize={180} />
            </FeatureFlag>
          ) : (
            <div className="notes-grid">
              {pinned.map(renderCard)}
            </div>
          )}
        </section>
      )}

      {others.length > 0 && (
        <section className="notes-section">
          {pinned.length > 0 && <h4 className="section-label">Others</h4>}
          {useVirt ? (
            <FeatureFlag name="virtualization">
              <VirtualNoteList items={others} renderItem={renderCard} estimateSize={180} />
            </FeatureFlag>
          ) : (
            <div className="notes-grid">
              {others.map(renderCard)}
            </div>
          )}
        </section>
      )}

      {pagination.pages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          <button
            className="btn ghost"
            disabled={pagination.page <= 1}
            onClick={() => onPage(pagination.page - 1)}
          >
            ‹ Prev
          </button>
          <span className="muted">
            Page {pagination.page} of {pagination.pages} · {pagination.total} notes
          </span>
          <button
            className="btn ghost"
            disabled={pagination.page >= pagination.pages}
            onClick={() => onPage(pagination.page + 1)}
          >
            Next ›
          </button>
        </nav>
      )}
    </>
  );
}