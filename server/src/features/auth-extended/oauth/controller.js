'use strict';



async function start(provider, req, res) {
  const clientId = process.env[`OAUTH_${provider.toUpperCase()}_CLIENT_ID`];
  const redirectUri = `${process.env.CLIENT_ORIGIN || 'http://localhost:5173'}/oauth/${provider}/callback`;
  if (!clientId) return res.status(501).json({ success: false, message: `OAuth ${provider} not configured` });
  const url = provider === 'google'
    ? `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=openid%20email%20profile`
    : `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email`;
  res.json({ success: true, data: { url } });
}

async function callback(provider, req, res) {
  res.json({ success: true, message: `OAuth ${provider} callback (stub — exchange not implemented)`, data: { code: req.query.code || null } });
}

async function link(provider, req, res) {
  res.json({ success: true, message: `Linking ${provider} is a stub in this build` });
}

exports.start = async (req, res, next) => { try { await start(req.params.provider, req, res); } catch (e) { next(e); } };
exports.callback = async (req, res, next) => { try { await callback(req.params.provider, req, res); } catch (e) { next(e); } };
exports.link = async (req, res, next) => { try { await link(req.params.provider, req, res); } catch (e) { next(e); } };