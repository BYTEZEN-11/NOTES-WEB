'use strict';

const ALLOWED = ['name', 'body', 'tags', 'color', 'isPinned'];

function pickAllowed(obj, allowed = ALLOWED) {
  const out = {};
  for (const k of allowed) {
    if (obj && Object.prototype.hasOwnProperty.call(obj, k) && obj[k] !== undefined) {
      out[k] = obj[k];
    }
  }
  return out;
}

function fromCreateBody(body) {
  const o = pickAllowed(body, ['name', 'body', 'tags', 'color', 'isPinned']);
  if (Array.isArray(o.tags)) {
    o.tags = [...new Set(o.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 20);
  }
  return o;
}

function fromUpdateBody(body) {
  return fromCreateBody(body);
}

function serializeTemplate(t) {
  if (!t) return null;
  const obj = typeof t.toObject === 'function' ? t.toObject() : t;
  delete obj.__v;
  if (obj._id) obj._id = String(obj._id);
  if (obj.owner) obj.owner = String(obj.owner);
  return obj;
}

module.exports = { fromCreateBody, fromUpdateBody, serializeTemplate, ALLOWED };