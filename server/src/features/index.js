'use strict';

const fs = require('fs');
const path = require('path');
const { isEnabled, setFlag, listFlags } = require('../shared/featureFlags');
const logger = require('../config/logger');

const FEATURES_DIR = path.join(__dirname);

function loadModules() {
  const modules = [];
  if (!fs.existsSync(FEATURES_DIR)) return modules;
  const entries = fs.readdirSync(FEATURES_DIR, { withFileTypes: true });
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const modPath = path.join(FEATURES_DIR, e.name);
    const indexPath = path.join(modPath, 'index.js');
    if (!fs.existsSync(indexPath)) continue;
    try {
      const mod = require(indexPath);
      if (!mod || typeof mod !== 'object') continue;
      mod.name = mod.name || e.name;
      modules.push(mod);
    } catch (err) {
      logger.warn(`feature module load failed (${e.name}):`, err.message);
    }
  }
  return modules;
}

let _modules = null;
function modules() {
  if (!_modules) _modules = loadModules();
  return _modules;
}

async function mountFeatures(app) {
  const list = modules();
  const mounted = [];
  for (const mod of list) {
    const name = mod.name;
    if (mod.flag && !mod.flag()) {
      logger.info(`feature [${name}] disabled by flag — skipping`);
      continue;
    }
    try {
      if (typeof mod.init === 'function') {
        await mod.init({ app, setFlag, isEnabled, logger });
      }
      const router = typeof mod.router === 'function' ? mod.router() : null;
      if (router && mod.basePath) {
        app.use(mod.basePath, router);
        mounted.push({ name, path: mod.basePath });
        logger.info(`feature [${name}] mounted at ${mod.basePath}`);
      } else if (router && !mod.basePath) {
        app.use(router);
        mounted.push({ name });
        logger.info(`feature [${name}] mounted (no basePath)`);
      }
    } catch (err) {
      logger.error(`feature [${name}] init failed — disabling:`, err.message);
      setFlag(name, false);
    }
  }
  return { mounted, total: list.length, flags: listFlags() };
}

function router() {
  const r = require('express').Router();
  r.get('/features', (_req, res) => {
    res.json({ success: true, data: { flags: listFlags() } });
  });
  return r;
}

module.exports = { mountFeatures, modules, listFlags, isEnabled, router, basePath: '/api/v1/core' };