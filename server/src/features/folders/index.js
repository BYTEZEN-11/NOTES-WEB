'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'folders',
  flag: () => isEnabled('folders'),
  basePath: '/api/v1/folders',
  router: () => require('./routes'),
  models: () => {
    try { return [require('./model')]; } catch { return []; }
  },
  init: async () => {},
};