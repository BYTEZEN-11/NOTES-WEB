'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'sharing',
  flag: () => isEnabled('sharing'),
  basePath: '/api/v1/shares',
  router: () => require('./routes'),
  models: () => {
    try { return [require('./model')]; } catch { return []; }
  },
  init: async () => {},
};