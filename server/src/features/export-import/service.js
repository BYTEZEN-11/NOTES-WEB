'use strict';

const Note = require('../../models/Note.model');
const ApiError = require('../../utils/ApiError');
const { serializeNote } = require('../../dtos/note.dto');

async function notesAsJson(ownerId) {
  const items = await Note.find({ owner: ownerId }).sort({ updatedAt: -1 }).lean();
  return JSON.stringify({ exportedAt: new Date().toISOString(), count: items.length, notes: items.map(serializeNote) }, null, 2);
}

function notesAsMarkdown(items) {
  return items.map((n) => {
    const tags = (n.tags || []).map((t) => `#${t}`).join(' ');
    return `# ${n.title}\n\n${n.content}\n\n${tags}\n\n---\n`;
  }).join('\n');
}

function tryMarkdownToPdf() {
  try {
    return require('pdfkit');
  } catch {
    return null;
  }
}

async function notesAsPdf(ownerId) {
  const PDFDocument = tryMarkdownToPdf();
  if (!PDFDocument) {
    throw ApiError.notImplemented('PDF export requires pdfkit (npm i pdfkit)');
  }
  const items = await Note.find({ owner: ownerId }).sort({ updatedAt: -1 }).lean();
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.fontSize(20).text('Notes export', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).fillColor('#666').text(`Exported ${new Date().toISOString()} · ${items.length} notes`);
    doc.moveDown();
    doc.fillColor('#000');
    for (const n of items) {
      doc.fontSize(14).text(n.title || '(untitled)');
      doc.fontSize(9).fillColor('#888').text(new Date(n.updatedAt).toISOString());
      doc.fillColor('#000').fontSize(11).text(n.content || '', { align: 'left' });
      if (n.tags?.length) doc.fontSize(9).fillColor('#666').text((n.tags || []).map((t) => `#${t}`).join(' '));
      doc.moveDown();
      doc.fillColor('#000');
    }
    doc.end();
  });
}

exports.exportNotes = async (ownerId, format) => {
  const fmt = String(format || 'json').toLowerCase();
  if (fmt === 'json') {
    return { body: await notesAsJson(ownerId), mime: 'application/json', filename: `notes-${Date.now()}.json` };
  }
  if (fmt === 'md' || fmt === 'markdown') {
    const items = await Note.find({ owner: ownerId }).sort({ updatedAt: -1 }).lean();
    return { body: notesAsMarkdown(items), mime: 'text/markdown', filename: `notes-${Date.now()}.md` };
  }
  if (fmt === 'pdf') {
    const buf = await notesAsPdf(ownerId);
    return { body: buf, mime: 'application/pdf', filename: `notes-${Date.now()}.pdf` };
  }
  throw ApiError.badRequest('Unsupported export format (use json|md|pdf)');
};

exports.importNotes = async (ownerId, file) => {
  if (!file) throw ApiError.badRequest('No file provided');
  const text = file.buffer ? file.buffer.toString('utf8') : String(file);
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw ApiError.badRequest('Invalid JSON file');
  }
  const list = Array.isArray(parsed) ? parsed : parsed.notes;
  if (!Array.isArray(list)) throw ApiError.badRequest('Expected array of notes or { notes: [...] }');
  const created = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const payload = {
      title: String(item.title || 'Untitled').slice(0, 200),
      content: String(item.content || '').slice(0, 20000),
      color: item.color || 'default',
      isPinned: !!item.isPinned,
      tags: Array.isArray(item.tags) ? item.tags.slice(0, 20).map((t) => String(t).toLowerCase()) : [],
    };
    const doc = await Note.create({ ...payload, owner: ownerId });
    created.push(serializeNote(doc));
  }
  return { imported: created.length };
};