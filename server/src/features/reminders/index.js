'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'reminders',
  flag: () => isEnabled('reminders'),
  basePath: '/api/v1/reminders',
  router: () => require('./routes'),
  models: () => {
    try { return [require('./model')]; } catch { return []; }
  },
  init: async () => {
    try {
      const svc = require('./service');
      svc.installCron();
    } catch (err) {
      throw new Error('reminders init failed: ' + err.message);
    }
  },
};