'use strict';

const { isEnabled, listFlags } = require('../../shared/featureFlags');

module.exports = {
  name: 'core',
  flag: () => isEnabled('core'),
  basePath: '/api/v1/core',
  router: () => {
    const r = require('express').Router();
    r.get('/features', (_req, res) => {
      res.json({ success: true, data: { flags: listFlags() } });
    });
    return r;
  },
  models: () => [],
  init: async () => {},
};