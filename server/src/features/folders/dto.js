'use strict';

const pickAllowed = (obj, allowed) => {
  const out = {};
  for (const k of allowed) {
    if (obj && Object.prototype.hasOwnProperty.call(obj, k) && obj[k] !== undefined) out[k] = obj[k];
  }
  return out;
};
const fromCreateBody = (body) => pickAllowed(body, ['name', 'color', 'parentId']);
const fromUpdateBody = (body) => pickAllowed(body, ['name', 'color', 'parentId']);

function serializeFolder(f) {
  if (!f) return null;
  const o = typeof f.toObject === 'function' ? f.toObject() : f;
  delete o.__v;
  if (o._id) o._id = String(o._id);
  if (o.owner) o.owner = String(o.owner);
  if (o.parentId) o.parentId = String(o.parentId);
  return o;
}

module.exports = { fromCreateBody, fromUpdateBody, serializeFolder };