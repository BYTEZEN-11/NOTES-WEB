'use strict';

const crypto = require('crypto');
const Webhook = require('./model');
const ApiError = require('../../utils/ApiError');
const { enqueue } = require('../../shared/jobQueue');
const logger = require('../../config/logger');
const Note = require('../../models/Note.model');

const isValidId = (id) => typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/);

exports.list = async (ownerId) => {
  const items = await Webhook.find({ owner: ownerId }).sort({ createdAt: -1 }).lean();
  return items.map((w) => ({ _id: String(w._id), url: w.url, events: w.events, enabled: w.enabled, lastDeliveredAt: w.lastDeliveredAt, lastError: w.lastError, createdAt: w.createdAt }));
};

exports.create = async (ownerId, body) => {
  const w = await Webhook.create({ ...body, owner: ownerId });
  return w;
};

exports.remove = async (ownerId, id) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid id');
  const w = await Webhook.findOneAndDelete({ _id: id, owner: ownerId });
  if (!w) throw ApiError.notFound('Webhook not found');
  return { _id: String(w._id) };
};

async function deliverOne(w, event, payload) {
  const body = JSON.stringify({ event, payload, at: new Date().toISOString() });
  const headers = { 'Content-Type': 'application/json' };
  if (w.secret) {
    const sig = crypto.createHmac('sha256', w.secret).update(body).digest('hex');
    headers['X-Notes-Signature'] = sig;
  }
  try {
    const resp = await fetch(w.url, { method: 'POST', headers, body, signal: AbortSignal.timeout(8000) });
    w.lastDeliveredAt = new Date();
    w.lastError = resp.ok ? null : `${resp.status}`;
    await w.save();
    return resp.ok;
  } catch (err) {
    w.lastError = err.message;
    await w.save();
    logger.warn(`webhook delivery failed: ${w.url} — ${err.message}`);
    return false;
  }
}

exports.dispatchEvent = async (ownerId, event, payload) => {
  const hooks = await Webhook.find({ owner: ownerId, enabled: true, events: event });
  const results = await Promise.allSettled(hooks.map((w) => deliverOne(w, event, payload)));
  return results.length;
};

exports.test = async (ownerId, id) => {
  if (!isValidId(id)) throw ApiError.badRequest('Invalid id');
  const w = await Webhook.findOne({ _id: id, owner: ownerId });
  if (!w) throw ApiError.notFound('Webhook not found');
  const ok = await deliverOne(w, 'webhook.test', { message: 'Hello from Notes App' });
  return { delivered: ok };
};

let installed = false;
exports.installHooks = () => {
  if (installed) return;
  installed = true;
  Note.schema.post('save', function (doc) {
    enqueue('webhook-dispatch', { ownerId: String(doc.owner), event: this.isNew ? 'note.created' : 'note.updated', payload: { id: String(doc._id), title: doc.title } }).catch(() => {});
  });
  Note.schema.post('findOneAndDelete', function (doc) {
    if (!doc) return;
    enqueue('webhook-dispatch', { ownerId: String(doc.owner), event: 'note.deleted', payload: { id: String(doc._id) } }).catch(() => {});
  });
};