'use strict';

const Template = require('./model');
const ApiError = require('../../utils/ApiError');
const { fromCreateBody, fromUpdateBody, serializeTemplate } = require('./dto');

exports.list = async (ownerId) => {
  const items = await Template.find({ owner: ownerId }).sort({ updatedAt: -1 }).lean();
  return items.map(serializeTemplate);
};

exports.create = async (ownerId, body) => {
  const payload = fromCreateBody(body);
  if (!payload.name) throw ApiError.badRequest('name is required');
  const tpl = await Template.create({ ...payload, owner: ownerId });
  return serializeTemplate(tpl);
};

exports.remove = async (ownerId, id) => {
  if (!id.match(/^[0-9a-fA-F]{24}$/)) throw ApiError.badRequest('Invalid template id');
  const tpl = await Template.findOneAndDelete({ _id: id, owner: ownerId });
  if (!tpl) throw ApiError.notFound('Template not found');
  return serializeTemplate(tpl);
};

exports.update = async (ownerId, id, body) => {
  if (!id.match(/^[0-9a-fA-F]{24}$/)) throw ApiError.badRequest('Invalid template id');
  const payload = fromUpdateBody(body);
  if (Object.keys(payload).length === 0) throw ApiError.badRequest('No updatable fields');
  const tpl = await Template.findOneAndUpdate({ _id: id, owner: ownerId }, payload, { new: true, runValidators: true });
  if (!tpl) throw ApiError.notFound('Template not found');
  return serializeTemplate(tpl);
};

exports.seedDefaults = async (ownerId) => {
  const defaults = [
    { name: 'Meeting notes', body: '# Meeting\n\n**Date:** \n**Attendees:** \n\n## Agenda\n- \n\n## Notes\n\n\n## Action items\n- [ ] ' },
    { name: 'Todo', body: '# Todo\n\n- [ ] \n- [ ] \n- [ ] \n' },
    { name: 'Journal', body: '# Journal — \n\n## Mood\n\n\n## What happened\n\n\n## Grateful for\n- \n- \n' },
  ];
  await Template.insertMany(defaults.map((d) => ({ ...d, owner: ownerId })));
};