'use strict';

const Note = require('../../models/Note.model');
const ApiError = require('../../utils/ApiError');
const { serializeNote } = require('../../dtos/note.dto');

const isValidId = (id) => typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/);

exports.list = async (ownerId, query = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const skip = (page - 1) * limit;
  const filter = { owner: ownerId, deletedAt: { $ne: null } };
  const [items, total] = await Promise.all([
    Note.find(filter).sort({ deletedAt: -1 }).skip(skip).limit(limit).lean(),
    Note.countDocuments(filter),
  ]);
  return {
    items: items.map(serializeNote),
    pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) },
  };
};

exports.softDelete = async (ownerId, id) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid note id');
  const note = await Note.findOneAndUpdate(
    { _id: id, owner: ownerId, deletedAt: null },
    { $set: { deletedAt: new Date() } },
    { new: true }
  );
  if (!note) throw ApiError.notFound('Note not found or already deleted');
  return serializeNote(note);
};

exports.restore = async (ownerId, id) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid note id');
  const note = await Note.findOneAndUpdate(
    { _id: id, owner: ownerId, deletedAt: { $ne: null } },
    { $set: { deletedAt: null } },
    { new: true }
  );
  if (!note) throw ApiError.notFound('Note not found or not deleted');
  return serializeNote(note);
};

exports.hardDelete = async (ownerId, id) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid note id');
  const note = await Note.findOneAndDelete({ _id: id, owner: ownerId });
  if (!note) throw ApiError.notFound('Note not found');
  return serializeNote(note);
};

exports.empty = async (ownerId) => {
  const r = await Note.deleteMany({ owner: ownerId, deletedAt: { $ne: null } });
  return { deleted: r.deletedCount || 0 };
};