'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'advanced-filters',
  flag: () => isEnabled('advanced-filters'),
  basePath: '/api/v1/search',
  router: () => require('./routes'),
  models: () => {
    try { return [require('./model')]; } catch { return []; }
  },
  init: async () => {},
};