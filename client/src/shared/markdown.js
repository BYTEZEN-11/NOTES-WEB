import { tryImport } from './optional.js';

let _marked = null;
let _dompurify = null;

async function getMarked() {
  if (_marked) return _marked;
  const mod = await tryImport('marked');
  _marked = mod?.marked || mod?.default || null;
  return _marked;
}

async function getDomPurify() {
  if (_dompurify) return _dompurify;
  const mod = await tryImport('dompurify');
  _dompurify = mod?.default || mod?.DOMPurify || mod || null;
  return _dompurify;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function simpleMarkdown(src) {
  const lines = String(src || '').split('\n');
  const out = [];
  let inCode = false;
  let inList = false;
  let para = [];
  const flushPara = () => {
    if (!para.length) return;
    const text = para.join(' ').trim();
    if (text) out.push(`<p>${inline(text)}</p>`);
    para = [];
  };
  const flushList = () => {
    if (inList) { out.push('</ul>'); inList = false; }
  };
  const inline = (s) =>
    escapeHtml(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" rel="noopener noreferrer">$1</a>');
  for (const raw of lines) {
    const line = raw.replace(/\r$/, '');
    if (line.startsWith('```')) {
      flushPara(); flushList();
      if (inCode) { out.push('</code></pre>'); inCode = false; }
      else { out.push('<pre><code>'); inCode = true; }
      continue;
    }
    if (inCode) { out.push(escapeHtml(line) + '\n'); continue; }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      flushPara(); flushList();
      out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);
      continue;
    }
    const li = /^\s*[-*]\s+(.*)$/.exec(line);
    if (li) {
      flushPara();
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${inline(li[1])}</li>`);
      continue;
    }
    if (!line.trim()) { flushPara(); flushList(); continue; }
    para.push(line.trim());
  }
  flushPara(); flushList();
  if (inCode) out.push('</code></pre>');
  return out.join('\n');
}

export async function renderMarkdown(src) {
  const marked = await getMarked();
  const DOMPurify = await getDomPurify();
  let html;
  if (marked && typeof marked.parse === 'function') {
    try { html = marked.parse(src || ''); } catch { html = simpleMarkdown(src); }
  } else if (marked && typeof marked === 'function') {
    try { html = marked(src || ''); } catch { html = simpleMarkdown(src); }
  } else {
    html = simpleMarkdown(src);
  }
  if (DOMPurify && typeof DOMPurify.sanitize === 'function') {
    try { return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } }); } catch { return html; }
  }
  return html;
}

export function renderMarkdownSync(src) {
  return simpleMarkdown(src);
}

export default { renderMarkdown, renderMarkdownSync };