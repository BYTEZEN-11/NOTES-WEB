'use strict';

const { isEnabled } = require('../../shared/featureFlags');

module.exports = {
  name: 'export-import',
  flag: () => isEnabled('export-import'),
  basePath: '/api/v1/export-import',
  router: () => require('./routes'),
  models: () => [],
  init: async () => {},
};