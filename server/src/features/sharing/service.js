'use strict';

const crypto = require('crypto');
const ShareLink = require('./model');
const Note = require('../../models/Note.model');
const ApiError = require('../../utils/ApiError');
const { serializeNote } = require('../../dtos/note.dto');

const isValidId = (id) => typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/);

function makeSlug() {
  return crypto.randomBytes(12).toString('base64url');
}

exports.create = async (ownerId, { noteId, permission = 'view', expiresAt = null }) => {
  if (!isValidId(noteId)) throw ApiError.badRequest('Invalid noteId');
  const note = await Note.findOne({ _id: noteId, owner: ownerId });
  if (!note) throw ApiError.notFound('Note not found');
  const slug = makeSlug();
  const link = await ShareLink.create({ noteId, owner: ownerId, slug, permission, expiresAt });
  return link;
};

exports.list = async (ownerId, { noteId } = {}) => {
  const filter = { owner: ownerId };
  if (noteId) {
    if (!isValidId(noteId)) throw ApiError.badRequest('Invalid noteId');
    filter.noteId = noteId;
  }
  const items = await ShareLink.find(filter).sort({ createdAt: -1 }).lean();
  return items.map((s) => ({ _id: String(s._id), noteId: String(s.noteId), slug: s.slug, permission: s.permission, expiresAt: s.expiresAt, revokedAt: s.revokedAt, visits: s.visits, url: `/share/${s.slug}`, createdAt: s.createdAt }));
};

exports.remove = async (ownerId, id) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid share id');
  const link = await ShareLink.findOneAndDelete({ _id: id, owner: ownerId });
  if (!link) throw ApiError.notFound('Share not found');
  return { _id: String(link._id) };
};

exports.publicGet = async (slug) => {
  const link = await ShareLink.findOne({ slug });
  if (!link || link.revokedAt) throw ApiError.notFound('Share not found');
  if (link.expiresAt && new Date(link.expiresAt) < new Date()) throw ApiError.notFound('Share expired');
  link.visits += 1;
  await link.save();
  const note = await Note.findOne({ _id: link.noteId });
  if (!note) throw ApiError.notFound('Note not found');
  return {
    note: serializeNote(note),
    permission: link.permission,
    slug,
  };
};