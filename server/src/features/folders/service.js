'use strict';

const Folder = require('./model');
const ApiError = require('../../utils/ApiError');
const { fromCreateBody, fromUpdateBody, serializeFolder } = require('./dto');

const isValidId = (id) => typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/);

exports.list = async (ownerId) => {
  const items = await Folder.find({ owner: ownerId }).sort({ updatedAt: -1 }).lean();
  return items.map(serializeFolder);
};

exports.create = async (ownerId, body) => {
  const payload = fromCreateBody(body);
  if (!payload.name) throw ApiError.badRequest('name is required');
  if (payload.parentId && !isValidId(payload.parentId)) throw ApiError.badRequest('Invalid parentId');
  if (payload.parentId) {
    const parent = await Folder.findOne({ _id: payload.parentId, owner: ownerId });
    if (!parent) throw ApiError.notFound('Parent folder not found');
  }
  const f = await Folder.create({ ...payload, owner: ownerId });
  return serializeFolder(f);
};

exports.update = async (ownerId, id, body) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid folder id');
  const payload = fromUpdateBody(body);
  if (Object.keys(payload).length === 0) throw ApiError.badRequest('No updatable fields');
  if (payload.parentId && !isValidId(payload.parentId)) throw ApiError.badRequest('Invalid parentId');
  if (payload.parentId && String(payload.parentId) === String(id)) throw ApiError.badRequest('Folder cannot be its own parent');
  const f = await Folder.findOneAndUpdate({ _id: id, owner: ownerId }, payload, { new: true, runValidators: true });
  if (!f) throw ApiError.notFound('Folder not found');
  return serializeFolder(f);
};

exports.remove = async (ownerId, id) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid folder id');
  const f = await Folder.findOneAndDelete({ _id: id, owner: ownerId });
  if (!f) throw ApiError.notFound('Folder not found');
  await Folder.updateMany({ owner: ownerId, parentId: id }, { parentId: null });
  return serializeFolder(f);
};