'use strict';

const Note = require('../models/Note.model');
const ApiError = require('../utils/ApiError');
const { fromCreateBody, fromUpdateBody, serializeNote } = require('../dtos/note.dto');

const QUERY_TIMEOUT_MS = 3000;

const MAX_SEARCH_LENGTH = 100;

function buildFilter(ownerId, query) {
  const filter = { owner: ownerId };
  if (query.color && query.color !== 'all') {
    filter.color = String(query.color);
  }
  if (typeof query.isPinned === 'string') {
    if (query.isPinned === 'true') filter.isPinned = true;
    else if (query.isPinned === 'false') filter.isPinned = false;
  }
  if (query.tag) {
    filter.tags = String(query.tag).toLowerCase();
  }
  if (query.search) {
    const term = String(query.search).trim();
    if (term.length > MAX_SEARCH_LENGTH) {
      throw ApiError.badRequest(`search is too long (max ${MAX_SEARCH_LENGTH} chars)`);
    }
    if (term) {

      filter.$and = filter.$and || [];
      filter.$and.push({ $text: { $search: term } });
    }
  }
  return filter;
}
function buildSort(query) {
  const map = {
    updatedAt: { isPinned: -1, updatedAt: -1 },
    createdAt: { isPinned: -1, createdAt: -1 },
    title: { isPinned: -1, title: 1 },
    relevance: { score: { $meta: 'textScore' }, isPinned: -1, updatedAt: -1 },
  };
  return map[query.sort] || map.updatedAt;
}
exports.listNotes = async (ownerId, query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const skip = (page - 1) * limit;
  const filter = buildFilter(ownerId, query);
  const sort = buildSort(query);
  const isTextSearch = Boolean(query.search);
  const projection = isTextSearch ? { score: { $meta: 'textScore' } } : undefined;
  const [items, total] = await Promise.all([
    Note.find(filter, projection)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .maxTimeMS(QUERY_TIMEOUT_MS)
      .lean(),
    Note.countDocuments(filter).maxTimeMS(QUERY_TIMEOUT_MS),
  ]);
  return {
    items: items.map(serializeNote),
    pagination: {
      page,
      limit,
      total,
      pages: Math.max(Math.ceil(total / limit), 1),
    },
  };
};
exports.listTags = async (ownerId) => {
  const tags = await Note.distinct('tags', { owner: ownerId });
  return tags.filter(Boolean).sort();
};
exports.getNote = async (ownerId, noteId) => {
  if (!noteId.match(/^[0-9a-fA-F]{24}$/)) throw ApiError.badRequest('Invalid note id');
  const note = await Note.findOne({ _id: noteId, owner: ownerId });
  if (!note) throw ApiError.notFound('Note not found');
  return serializeNote(note);
};
exports.createNote = async (ownerId, body) => {
  const payload = fromCreateBody(body);
  const note = await Note.create({ ...payload, owner: ownerId });
  return serializeNote(note);
};
exports.updateNote = async (ownerId, noteId, body, expectedUpdatedAt) => {
  if (!noteId.match(/^[0-9a-fA-F]{24}$/)) throw ApiError.badRequest('Invalid note id');
  const payload = fromUpdateBody(body);
  if (Object.keys(payload).length === 0) {
    throw ApiError.badRequest('No updatable fields provided');
  }
  const filter = { _id: noteId, owner: ownerId };
  if (expectedUpdatedAt) {
    const expected = new Date(expectedUpdatedAt);
    if (Number.isNaN(expected.getTime())) {
      throw ApiError.badRequest('Invalid expectedUpdatedAt');
    }
    filter.updatedAt = expected;
  }
  const note = await Note.findOneAndUpdate(filter, payload, {
    new: true,
    runValidators: true,
  });
  if (!note) {
    const exists = await Note.exists({ _id: noteId, owner: ownerId });
    if (!exists) throw ApiError.notFound('Note not found');
    throw ApiError.conflict('Note was modified by another session. Please reload and retry.');
  }
  return serializeNote(note);
};
exports.togglePin = async (ownerId, noteId, isPinned) => {
  return exports.updateNote(ownerId, noteId, { isPinned: Boolean(isPinned) });
};
exports.deleteNote = async (ownerId, noteId) => {
  if (!noteId.match(/^[0-9a-fA-F]{24}$/)) throw ApiError.badRequest('Invalid note id');
  const note = await Note.findOneAndDelete({ _id: noteId, owner: ownerId });
  if (!note) throw ApiError.notFound('Note not found');
  return serializeNote(note);
};