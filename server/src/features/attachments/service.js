'use strict';

const Attachment = require('./model');
const Note = require('../../models/Note.model');
const ApiError = require('../../utils/ApiError');
const { init: initStorage } = require('../../shared/storage');
const logger = require('../../config/logger');

const isValidId = (id) => typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/);

const ALLOWED_MIMES = new Set([
  'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml',
  'application/pdf', 'text/plain', 'text/markdown',
]);

exports.upload = async (ownerId, noteId, file) => {
  if (!isValidId(noteId)) throw ApiError.badRequest('Invalid noteId');
  if (!file) throw ApiError.badRequest('No file provided');
  if (file.size > 10 * 1024 * 1024) throw ApiError.badRequest('File too large (10MB max)');
  if (file.mimetype && !ALLOWED_MIMES.has(file.mimetype)) throw ApiError.badRequest(`Unsupported file type: ${file.mimetype}`);

  const note = await Note.findOne({ _id: noteId, owner: ownerId });
  if (!note) throw ApiError.notFound('Note not found');

  const storage = initStorage();
  const key = storage.key(file.originalname || 'file');
  const buf = file.buffer || (file.path ? require('fs').readFileSync(file.path) : null);
  if (!buf) throw ApiError.badRequest('Empty file');
  const put = await storage.put(key, buf, file.mimetype || 'application/octet-stream');

  const att = await Attachment.create({
    noteId, owner: ownerId,
    filename: file.originalname || key,
    mime: file.mimetype || 'application/octet-stream',
    size: file.size,
    storageKey: put.key,
    url: put.url,
  });
  return att;
};

exports.list = async (ownerId, noteId) => {
  if (!isValidId(noteId)) throw ApiError.badRequest('Invalid noteId');
  const items = await Attachment.find({ owner: ownerId, noteId }).sort({ createdAt: -1 }).lean();
  return items.map((a) => ({ _id: String(a._id), noteId: String(a.noteId), filename: a.filename, mime: a.mime, size: a.size, url: a.url, createdAt: a.createdAt }));
};

exports.remove = async (ownerId, id) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid attachment id');
  const att = await Attachment.findOneAndDelete({ _id: id, owner: ownerId });
  if (!att) throw ApiError.notFound('Attachment not found');
  try {
    const storage = initStorage();
    await storage.remove(att.storageKey);
  } catch (err) {
    logger.warn('attachment storage cleanup failed:', err.message);
  }
  return { _id: String(att._id) };
};