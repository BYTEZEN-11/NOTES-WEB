'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'attachments',
  flag: () => isEnabled('attachments'),
  basePath: '/api/v1/attachments',
  router: () => require('./routes'),
  models: () => {
    try { return [require('./model')]; } catch { return []; }
  },
  init: async () => {},
};