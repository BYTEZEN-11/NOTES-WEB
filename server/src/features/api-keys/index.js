'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'api-keys',
  flag: () => isEnabled('api-keys'),
  basePath: '/api/v1/tokens',
  router: () => require('./routes'),
  models: () => {
    try { return [require('./model')]; } catch { return []; }
  },
  init: async () => {},
};