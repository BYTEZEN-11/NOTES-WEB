'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'trash',
  flag: () => isEnabled('trash'),
  basePath: '/api/v1/trash',
  router: () => require('./routes'),
  models: () => [],
  init: async () => {},
};