'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'analytics-admin',
  flag: () => isEnabled('analytics-admin'),
  basePath: '/api/v1/analytics',
  router: () => require('./routes'),
  models: () => [],
  init: async () => {},
};