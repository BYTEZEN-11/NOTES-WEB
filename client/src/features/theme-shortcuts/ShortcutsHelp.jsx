import { useEffect, useState } from 'react';
import useHotkey from '../../shared/useHotkey.js';

const SHORTCUTS = [
  { keys: 'n', label: 'New note' },
  { keys: '/', label: 'Focus search' },
  { keys: 'Esc', label: 'Close modal' },
  { keys: '?', label: 'Show shortcuts' },
  { keys: 'p', label: 'Pin selected' },
  { keys: 'd', label: 'Delete selected' },
  { keys: 't', label: 'Toggle theme' },
  { keys: 'g', label: 'Go to dashboard' },
];

export default function ShortcutsHelp() {
  const [open, setOpen] = useState(false);

  useHotkey('?', () => setOpen((v) => !v));
  useHotkey('Escape', () => setOpen(false), { preventDefault: false });

  if (!open) return null;
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={() => setOpen(false)}>
      <div className="modal shortcuts-modal" onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <h2>Keyboard shortcuts</h2>
          <button type="button" className="btn ghost icon" onClick={() => setOpen(false)} aria-label="Close">×</button>
        </header>
        <div className="modal-body">
          <ul className="shortcuts-list">
            {SHORTCUTS.map((s) => (
              <li key={s.keys}>
                <kbd>{s.keys}</kbd>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}