import { useEffect, useState } from 'react';
import { trashService } from '../../api/services.js';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

export default function TrashView() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, type: null, id: null });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    setLoading(true);
    try {
      const r = await trashService.list();
      setItems(r?.data?.items || []);
      setError(null);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load trash');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRestore = async (id) => {
    try {
      await trashService.restore(id);
      showToast('Note restored successfully!', 'success');
      await load();
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to restore', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await trashService.remove(id);
      showToast('Note permanently deleted', 'success');
      await load();
      setConfirmDialog({ open: false, type: null, id: null });
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to delete', 'error');
    }
  };

  const handleEmptyTrash = async () => {
    try {
      await trashService.empty();
      showToast('Trash emptied successfully!', 'success');
      await load();
      setConfirmDialog({ open: false, type: null, id: null });
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to empty trash', 'error');
    }
  };

  const openDeleteDialog = (id) => {
    setConfirmDialog({ open: true, type: 'delete', id });
  };

  const openEmptyDialog = () => {
    setConfirmDialog({ open: true, type: 'empty', id: null });
  };

  const closeDialog = () => {
    setConfirmDialog({ open: false, type: null, id: null });
  };

  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="trash-view">
        <div className="empty-state">
          <div className="spinner"></div>
          <p>Loading trash...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="trash-view">
        <div className="alert error">{error}</div>
      </div>
    );
  }

  return (
    <div className="trash-view">
      {/* Header Section */}
      <div className="trash-header">
        <div className="trash-header-left">
          <div className="trash-icon">🗑️</div>
          <div className="trash-header-info">
            <h1>Trash</h1>
            <p className="trash-subtitle">
              {items.length === 0
                ? 'No items in trash'
                : `${items.length} ${items.length === 1 ? 'item' : 'items'} in trash`}
            </p>
          </div>
        </div>
        {items.length > 0 && (
          <button className="btn danger-solid trash-empty-btn" onClick={openEmptyDialog}>
            <span>🗑️</span>
            Empty Trash
          </button>
        )}
      </div>

      {/* Empty State */}
      {items.length === 0 ? (
        <div className="trash-empty-state">
          <div className="trash-empty-icon">🗑️</div>
          <h2>Trash is Empty</h2>
          <p>Deleted notes will appear here</p>
          <p className="trash-empty-hint">Notes in trash are automatically deleted after 30 days</p>
        </div>
      ) : (
        /* Trash Items Grid */
        <div className="trash-items-container">
          <div className="trash-items-grid">
            {items.map((item) => (
              <div key={item._id} className="trash-item-card">
                <div className="trash-item-header">
                  <div className="trash-item-icon">📄</div>
                  <div className="trash-item-meta">
                    {item.deletedAt && (
                      <span className="trash-item-date">
                        Deleted {formatDate(item.deletedAt)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="trash-item-content">
                  <h3 className="trash-item-title">{item.title || 'Untitled Note'}</h3>
                  {item.content && (
                    <p className="trash-item-preview">
                      {item.content.substring(0, 120)}
                      {item.content.length > 120 ? '...' : ''}
                    </p>
                  )}
                </div>

                <div className="trash-item-tags">
                  {item.tags && item.tags.length > 0 && (
                    <div className="trash-tags-list">
                      {item.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="trash-tag">
                          #{tag}
                        </span>
                      ))}
                      {item.tags.length > 3 && (
                        <span className="trash-tag-more">+{item.tags.length - 3}</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="trash-item-actions">
                  <button
                    className="btn trash-restore-btn"
                    onClick={() => handleRestore(item._id)}
                    title="Restore note"
                  >
                    <span>↩️</span>
                    Restore
                  </button>
                  <button
                    className="btn trash-delete-btn"
                    onClick={() => openDeleteDialog(item._id)}
                    title="Delete permanently"
                  >
                    <span>🗑️</span>
                    Delete Forever
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <span>{toast.type === 'success' ? '✓' : '✕'}</span>
          {toast.message}
        </div>
      )}

      {/* Confirm Dialogs */}
      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.type === 'delete'}
        title="Delete Permanently?"
        message="This note will be permanently deleted. This action cannot be undone."
        confirmText="Delete Forever"
        cancelText="Cancel"
        destructive={true}
        onConfirm={() => handleDelete(confirmDialog.id)}
        onCancel={closeDialog}
      />

      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.type === 'empty'}
        title="Empty Trash?"
        message={`Are you sure you want to permanently delete all ${items.length} ${
          items.length === 1 ? 'item' : 'items'
        } in trash? This action cannot be undone.`}
        confirmText="Empty Trash"
        cancelText="Cancel"
        destructive={true}
        onConfirm={handleEmptyTrash}
        onCancel={closeDialog}
      />
    </div>
  );
}