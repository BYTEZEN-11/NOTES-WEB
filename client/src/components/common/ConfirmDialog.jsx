import { useEffect, useState } from 'react';

export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) {
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onCancel?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onCancel]);
  if (!open) return null;
  const handleConfirm = async () => {
    try {
      setSubmitting(true);
      await onConfirm?.();
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={() => !submitting && onCancel?.()}
    >
      <div className="modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <h2>{title}</h2>
        </header>
        <div className="modal-body">
          <p>{message}</p>
        </div>
        <footer className="modal-foot">
          <button type="button" className="btn ghost" onClick={onCancel} disabled={submitting}>
            {cancelText}
          </button>
          <button
            type="button"
            className={destructive ? 'btn danger-solid' : 'btn primary'}
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting ? 'Working…' : confirmText}
          </button>
        </footer>
      </div>
    </div>
  );
}