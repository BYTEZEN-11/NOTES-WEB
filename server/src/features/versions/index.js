'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'versions',
  flag: () => isEnabled('versions'),
  basePath: '/api/v1/versions',
  router: () => require('./routes'),
  models: () => {
    try { return [require('./model')]; } catch { return []; }
  },
  init: async () => {
    try {
      const svc = require('./service');
      svc.installHooks();
    } catch (err) {
      throw new Error('versions init failed: ' + err.message);
    }
  },
};