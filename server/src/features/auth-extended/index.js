'use strict';

const { isEnabled } = require('../../shared/featureFlags');
module.exports = {
  name: 'auth-extended',
  flag: () => isEnabled('auth-extended'),
  basePath: '/api/v1/auth/extended',
  router: () => {
    const r = require('express').Router();
    try { r.use('/', require('./email-verify/routes')); } catch {}
    try { r.use('/2fa', require('./twofa/routes')); } catch {}
    try { r.use('/oauth', require('./oauth/routes')); } catch {}
    return r;
  },
  models: () => {
    const models = [];
    try { models.push(require('./email-verify/model')); } catch {}
    return models;
  },
  init: async () => {},
};