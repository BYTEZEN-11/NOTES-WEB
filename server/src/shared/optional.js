'use strict';

const logger = require('../config/logger');

function tryRequire(id) {
  try {
    return require(id);
  } catch (err) {
    logger.warn(`optional require failed: ${id} — ${err.code || err.message}`);
    return null;
  }
}

async function tryImport(id) {
  try {
    return await import(id);
  } catch (err) {
    logger.warn(`optional import failed: ${id} — ${err.code || err.message}`);
    return null;
  }
}

module.exports = { tryRequire, tryImport };