import { useState } from 'react';
import MarkdownPreview from './MarkdownPreview.jsx';

export default function MarkdownEditor({ value, onChange, placeholder = 'Write markdown…' }) {
  const [tab, setTab] = useState('write');
  return (
    <div className="markdown-editor">
      <div className="markdown-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'write'} className={'btn ghost small ' + (tab === 'write' ? 'on' : '')} onClick={() => setTab('write')}>Write</button>
        <button type="button" role="tab" aria-selected={tab === 'preview'} className={'btn ghost small ' + (tab === 'preview' ? 'on' : '')} onClick={() => setTab('preview')}>Preview</button>
        <button type="button" role="tab" aria-selected={tab === 'split'} className={'btn ghost small ' + (tab === 'split' ? 'on' : '')} onClick={() => setTab('split')}>Split</button>
      </div>
      {tab === 'write' && (
        <textarea
          className="note-content-input markdown-source"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          rows={10}
        />
      )}
      {tab === 'preview' && <MarkdownPreview source={value} />}
      {tab === 'split' && (
        <div className="markdown-split">
          <textarea
            className="note-content-input markdown-source"
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            rows={10}
          />
          <MarkdownPreview source={value} />
        </div>
      )}
    </div>
  );
}