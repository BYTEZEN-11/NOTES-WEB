'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'audit-profile',
  flag: () => isEnabled('audit-profile'),
  basePath: '/api/v1/audit-profile',
  router: () => require('./routes'),
  models: () => {
    try { return [require('./model')]; } catch { return []; }
  },
  init: async () => {
    try { require('./service').installHooks(); } catch (err) { throw new Error('audit-profile hooks: ' + err.message); }
  },
};