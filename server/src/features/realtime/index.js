'use strict';

const { isEnabled } = require('../../shared/featureFlags');
const sseHub = require('../../shared/sseHub');
const Note = require('../../models/Note.model');
const logger = require('../../config/logger');

let installed = false;

function install() {
  if (installed) return;
  installed = true;
  try {
    Note.schema.post('save', function (doc) {
      try {
        sseHub.publish(String(doc.owner), 'note:upsert', { id: String(doc._id), title: doc.title, updatedAt: doc.updatedAt });
      } catch (err) {
        logger.warn('sse publish failed:', err.message);
      }
    });
    Note.schema.post('findOneAndDelete', function (doc) {
      if (!doc) return;
      try { sseHub.publish(String(doc.owner), 'note:delete', { id: String(doc._id) }); } catch {}
    });
  } catch (err) {
    logger.warn('realtime hooks install failed:', err.message);
  }
}

module.exports = {
  name: 'realtime',
  flag: () => isEnabled('realtime'),
  basePath: '/api/v1/realtime',
  router: () => require('./routes'),
  models: () => [],
  init: async () => { install(); },
};