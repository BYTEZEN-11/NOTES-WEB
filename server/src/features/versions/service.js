'use strict';

const NoteVersion = require('./model');
const Note = require('../../models/Note.model');
const ApiError = require('../../utils/ApiError');
const { serializeNote } = require('../../dtos/note.dto');

const isValidId = (id) => typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/);

function snapshot(note) {
  const obj = typeof note.toObject === 'function' ? note.toObject() : note;
  return Object.fromEntries(Object.entries(obj).filter(([k]) => !k.startsWith('_') && k !== '__v'));
}

exports.snapshot = async (noteId, ownerId, editKind = 'update') => {
  if (!isValidId(noteId)) return null;
  const note = await Note.findOne({ _id: noteId, owner: ownerId });
  if (!note) return null;
  return NoteVersion.create({ noteId, owner: ownerId, snapshot: snapshot(note), editKind });
};

exports.list = async (ownerId, { noteId, page = 1, limit = 20 }) => {
  if (!isValidId(noteId)) throw ApiError.badRequest('Invalid noteId');
  const p = Math.max(parseInt(page, 10) || 1, 1);
  const l = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const skip = (p - 1) * l;
  const [items, total] = await Promise.all([
    NoteVersion.find({ owner: ownerId, noteId }).sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
    NoteVersion.countDocuments({ owner: ownerId, noteId }),
  ]);
  return { items, pagination: { page: p, limit: l, total, pages: Math.max(Math.ceil(total / l), 1) } };
};

exports.restore = async (ownerId, versionId) => {
  if (!isValidId(versionId)) throw ApiError.badRequest('Invalid version id');
  const v = await NoteVersion.findOne({ _id: versionId, owner: ownerId });
  if (!v) throw ApiError.notFound('Version not found');
  const snap = v.snapshot || {};
  const note = await Note.findOneAndUpdate(
    { _id: v.noteId, owner: ownerId },
    {
      $set: {
        title: snap.title,
        content: snap.content,
        color: snap.color,
        isPinned: snap.isPinned,
        tags: snap.tags,
        deletedAt: null,
      },
    },
    { new: true, runValidators: true }
  );
  if (!note) throw ApiError.notFound('Original note not found');
  await NoteVersion.create({ noteId: v.noteId, owner: ownerId, snapshot: snapshot(note), editKind: 'restore' });
  return serializeNote(note);
};

let hookInstalled = false;
exports.installHooks = () => {
  if (hookInstalled) return;
  hookInstalled = true;
  Note.schema.post('findOneAndUpdate', async function (doc) {
    if (!doc) return;
    try {
      const owner = String(doc.owner);
      await NoteVersion.create({ noteId: doc._id, owner, snapshot: snapshot(doc), editKind: 'update' });
    } catch {}
  });
  Note.schema.post('save', async function (doc) {
    try {
      const owner = String(doc.owner);
      await NoteVersion.create({ noteId: doc._id, owner, snapshot: snapshot(doc), editKind: this.isNew ? 'create' : 'update' });
    } catch {}
  });
};