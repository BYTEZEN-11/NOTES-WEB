'use strict';

const { isEnabled } = require('../../shared/featureFlags');

module.exports = {
  name: 'templates',
  flag: () => isEnabled('templates'),
  basePath: '/api/v1/templates',
  router: () => require('./routes'),
  models: () => {
    try { return [require('./model')]; } catch { return []; }
  },
  init: async () => {},
};