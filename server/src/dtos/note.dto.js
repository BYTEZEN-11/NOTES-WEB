'use strict';

const ALLOWED_CREATE_FIELDS = ['title', 'content', 'color', 'isPinned', 'tags', 'folder'];
const ALLOWED_UPDATE_FIELDS = ALLOWED_CREATE_FIELDS;
exports.ALLOWED_UPDATE_FIELDS = ALLOWED_UPDATE_FIELDS;
function pickAllowed(obj, allowed) {
  if (!obj || typeof obj !== 'object') return {};
  const out = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      out[key] = obj[key];
    }
  }
  return out;
}
exports.fromCreateBody = (body) => {
  const p = pickAllowed(body, ALLOWED_CREATE_FIELDS);

  if (Array.isArray(p.tags)) {
    p.tags = [
      ...new Set(
        p.tags
          .map((t) => String(t).trim().toLowerCase())
          .filter(Boolean)
      ),
    ].slice(0, 20);
  }
  if (p.isPinned !== undefined) p.isPinned = Boolean(p.isPinned);
  return p;
};
exports.fromUpdateBody = (body) => exports.fromCreateBody(body);
exports.serializeNote = (note) => {
  if (!note) return null;
  const obj = typeof note.toObject === 'function' ? note.toObject() : { ...note };
  delete obj.__v;
  if (obj._id) obj._id = obj._id.toString();
  if (obj.owner) obj.owner = obj.owner.toString();
  return obj;
};
