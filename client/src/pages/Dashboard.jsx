import { useState } from 'react';
import { useNotes } from '../context/NotesContext.jsx';
import SearchBar from '../components/notes/SearchBar.jsx';
import FilterBar from '../components/notes/FilterBar.jsx';
import NoteList from '../components/notes/NoteList.jsx';
import NoteEditor from '../components/notes/NoteEditor.jsx';
import FolderTree from '../features/folders/FolderTree.jsx';
import SavedSearchesMenu from '../features/advanced-filters/SavedSearchesMenu.jsx';
import ExportImport from '../features/export-import/ExportImport.jsx';
import ReminderBell from '../features/reminders/ReminderBell.jsx';
import TemplatePicker from '../features/templates/TemplatePicker.jsx';
import { FeatureFlag } from '../shared/featureFlags.jsx';

export default function Dashboard() {
  const {
    notes, pagination, loading, refreshing, error, filters, tags, colors, refresh, setFilter,
  } = useNotes();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [tplOpen, setTplOpen] = useState(false);

  const openCreate = () => { setEditing(null); setEditorOpen(true); };
  const openEdit = (note) => { setEditing(note); setEditorOpen(true); };
  const closeEditor = () => setEditorOpen(false);

  const onTplPick = (tpl) => {
    setEditing({
      title: tpl.name || '',
      content: tpl.body || '',
      color: 'default',
      isPinned: false,
      tags: tpl.tags || [],
    });
    setTplOpen(false);
    setEditorOpen(true);
  };

  const stats = {
    total: pagination.total || 0,
    pinned: notes.filter(n => n.isPinned).length,
    tagged: notes.filter(n => n.tags?.length > 0).length,
  };

  return (
    <div className="dashboard">
      {!loading && notes.length > 0 && (
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-content">
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total Notes</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📌</div>
            <div className="stat-content">
              <div className="stat-value">{stats.pinned}</div>
              <div className="stat-label">Pinned</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏷️</div>
            <div className="stat-content">
              <div className="stat-value">{stats.tagged}</div>
              <div className="stat-label">Tagged</div>
            </div>
          </div>
        </div>
      )}
      
      <div className="dashboard-shell">
        <FeatureFlag name="folders">
          <FolderTree
            selectedFolder={filters.folder}
            onSelect={(id) => setFilter({ folder: id || '' })}
          />
        </FeatureFlag>

        <div className="dashboard-main">
          <div className="dashboard-toolbar">
            <SearchBar
              value={filters.search}
              onChange={(v) => setFilter({ search: v })}
            />
            <FeatureFlag name="advanced-filters">
              <SavedSearchesMenu onApply={(p) => setFilter(p)} />
            </FeatureFlag>
            <button className="btn primary" onClick={openCreate}>+ New note</button>
            <FeatureFlag name="templates">
              <button className="btn ghost" onClick={() => setTplOpen(true)}>📋 From template</button>
            </FeatureFlag>
            <FeatureFlag name="reminders">
              <ReminderBell onChange={refresh} />
            </FeatureFlag>
          </div>

          <FilterBar
            filters={filters}
            tags={tags}
            colors={colors}
            onChange={(patch) => setFilter(patch)}
          />

          <FeatureFlag name="export-import">
            <div className="dashboard-toolbar-secondary">
              <ExportImport onImport={refresh} />
            </div>
          </FeatureFlag>

          {error && (
            <div className="alert error">
              {error}{' '}
              <button className="btn ghost small" onClick={refresh}>Retry</button>
            </div>
          )}

          {refreshing && (
            <div className="refreshing-indicator" aria-label="Refreshing" />
          )}

          <NoteList
            notes={notes}
            loading={loading}
            pagination={pagination}
            onEdit={openEdit}
            onRefresh={refresh}
          />

          {editorOpen && (
            <NoteEditor
              note={editing}
              onClose={closeEditor}
              colors={colors}
              onSaved={refresh}
            />
          )}

          <FeatureFlag name="templates">
            {tplOpen && (
              <TemplatePicker
                onPick={onTplPick}
                onClose={() => setTplOpen(false)}
              />
            )}
          </FeatureFlag>
        </div>
      </div>
    </div>
  );
}