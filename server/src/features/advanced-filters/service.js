'use strict';

const SavedSearch = require('./model');
const ApiError = require('../../utils/ApiError');

const isValidId = (id) => typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/);

exports.list = async (ownerId) => {
  const items = await SavedSearch.find({ owner: ownerId }).sort({ updatedAt: -1 }).lean();
  return items.map((s) => ({ _id: String(s._id), name: s.name, query: s.query, createdAt: s.createdAt, updatedAt: s.updatedAt }));
};

exports.create = async (ownerId, { name, query }) => {
  const s = await SavedSearch.create({ owner: ownerId, name, query });
  return { _id: String(s._id), name: s.name, query: s.query };
};

exports.remove = async (ownerId, id) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid id');
  const s = await SavedSearch.findOneAndDelete({ _id: id, owner: ownerId });
  if (!s) throw ApiError.notFound('Saved search not found');
  return { _id: String(s._id) };
};