import { useEffect, useState } from 'react';
import { renderMarkdown } from '../../shared/markdown.js';

export default function MarkdownPreview({ source }) {
  const [html, setHtml] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const out = await renderMarkdown(source || '');
        if (!cancelled) setHtml(out);
      } catch {
        if (!cancelled) setHtml(`<pre>${String(source || '').replace(/</g, '&lt;')}</pre>`);
      }
    })();
    return () => { cancelled = true; };
  }, [source]);

  return (
    <div
      className="markdown-preview"
      role="region"
      aria-label="Markdown preview"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}