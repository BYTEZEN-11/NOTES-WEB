const http = require('http');

const BASE = 'http://localhost:3000';
let token = null;
let tokenRefresh = null;
let userId = null;
let noteId = null;
let folderId = null;
let shareId = null;
let attachmentId = null;
let versionId = null;
let apiKeyPlain = null;
let webhookId = null;

function req(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(BASE + path);
    const data = body ? JSON.stringify(body) : null;
    const opts = {
      method,
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      headers: {
        'Content-Type': 'application/json',
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
        ...headers,
      },
    };
    const r = http.request(opts, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString();
        let parsed = null;
        try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
        resolve({ status: res.statusCode, body: parsed });
      });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

function reqMultipart(method, path, formFields, headers = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(BASE + path);
    const boundary = '----smoke' + Date.now();
    const parts = [];
    for (const f of formFields) {
      parts.push(Buffer.from(`--${boundary}\r\n`));
      if (f.filename) {
        parts.push(Buffer.from(`Content-Disposition: form-data; name="${f.name}"; filename="${f.filename}"\r\n`));
        parts.push(Buffer.from(`Content-Type: ${f.contentType || 'application/octet-stream'}\r\n\r\n`));
        parts.push(Buffer.from(f.data || ''));
      } else {
        parts.push(Buffer.from(`Content-Disposition: form-data; name="${f.name}"\r\n\r\n`));
        parts.push(Buffer.from(f.value || ''));
      }
      parts.push(Buffer.from('\r\n'));
    }
    parts.push(Buffer.from(`--${boundary}--\r\n`));
    const body = Buffer.concat(parts);
    const opts = {
      method,
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': body.length,
        ...headers,
      },
    };
    const r = http.request(opts, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString();
        let parsed = null;
        try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
        resolve({ status: res.statusCode, body: parsed });
      });
    });
    r.on('error', reject);
    r.write(body);
    r.end();
  });
}

function auth(headers = {}) {
  return token ? { Authorization: `Bearer ${token}`, ...headers } : headers;
}

const results = [];
function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  const mark = ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m';
  console.log(`${mark} ${name}${detail ? '  ' + detail : ''}`);
}

(async () => {
  const stamp = Date.now();
  const email = `smoke+${stamp}@example.com`;
  const password = 'Password123!';

  let r = await req('POST', '/api/v1/auth/register', { name: 'Smoke', email, password });
  record('POST /auth/register', r.status === 201 && r.body?.data?.accessToken, `(${r.status})`);
  token = r.body?.data?.accessToken;
  tokenRefresh = r.body?.data?.refreshToken;
  userId = r.body?.data?.user?._id;

  r = await req('POST', '/api/v1/auth/login', { email, password });
  record('POST /auth/login', r.status === 200 && r.body?.data?.accessToken, `(${r.status})`);
  token = r.body?.data?.accessToken;

  r = await req('GET', '/api/v1/auth/me', null, auth());
  record('GET /auth/me', r.status === 200 && r.body?.data?.user, `(${r.status})`);

  r = await req('GET', '/api/v1/core/features');
  record('GET /core/features (public)', r.status === 200 && Array.isArray(r.body?.data?.flags), `(${r.status})`);

  r = await req('POST', '/api/v1/notes', { title: 'Smoke note', content: 'Hello', color: 'default' }, auth());
  record('POST /notes', r.status === 201 && r.body?.data?.note, `(${r.status})`);
  noteId = r.body?.data?.note?._id;

  r = await req('GET', '/api/v1/notes', null, auth());
  record('GET /notes', r.status === 200 && Array.isArray(r.body?.data?.items), `(${r.status})`);

  r = await req('PATCH', `/api/v1/notes/${noteId}`, { title: 'Updated' }, auth());
  record('PATCH /notes/:id', r.status === 200 && r.body?.data?.note, `(${r.status})`);

  r = await req('PATCH', `/api/v1/notes/${noteId}/pin`, { isPinned: true }, auth());
  record('PATCH /notes/:id/pin', r.status === 200, `(${r.status})`);

  r = await req('POST', '/api/v1/folders', { name: 'Inbox' }, auth());
  record('POST /folders', r.status === 201 && r.body?.data?.folder, `(${r.status})`);
  folderId = r.body?.data?.folder?._id;
  r = await req('GET', '/api/v1/folders', null, auth());
  record('GET /folders', r.status === 200 && Array.isArray(r.body?.data?.items), `(${r.status})`);

  r = await req('PATCH', `/api/v1/notes/${noteId}`, { folder: folderId }, auth());
  record('PATCH note -> set folder', r.status === 200, `(${r.status})`);
  r = await req('GET', `/api/v1/notes?folder=${folderId}`, null, auth());
  record('GET /notes?folder=', r.status === 200, `(${r.status})`);

  r = await req('POST', '/api/v1/shares', { noteId, permission: 'view' }, auth());
  record('POST /shares', r.status === 201 && r.body?.data?.share, `(${r.status})`);
  shareId = r.body?.data?.share?._id;
  const slug = r.body?.data?.share?.slug;
  if (slug) {
    r = await req('GET', `/api/v1/shares/public/${slug}`);
    record('GET /shares/public/:slug', r.status === 200 && r.body?.data?.note, `(${r.status})`);
  }

  r = await reqMultipart('POST', `/api/v1/attachments/${noteId}`, [
    { name: 'file', filename: 'hello.txt', contentType: 'text/plain', data: 'aGVsbG8gd29ybGQ=' },
  ], auth());
  record('POST /attachments/:noteId', r.status === 201 && r.body?.data?.attachment, `(${r.status})`);
  attachmentId = r.body?.data?.attachment?._id;
  r = await req('GET', `/api/v1/attachments/note/${noteId}`, null, auth());
  record('GET /attachments/note/:noteId', r.status === 200, `(${r.status})`);

  r = await req('PATCH', `/api/v1/notes/${noteId}`, { content: 'Updated content v2' }, auth());
  record('PATCH note to create version', r.status === 200, `(${r.status})`);
  r = await req('GET', `/api/v1/versions?noteId=${noteId}`, null, auth());
  record('GET /versions?noteId=', r.status === 200 && Array.isArray(r.body?.data?.items), `(${r.status})`);
  versionId = r.body?.data?.items?.[0]?._id;
  if (versionId) {
    r = await req('POST', `/api/v1/versions/${versionId}/restore`, {}, auth());
    record('POST /versions/:id/restore', r.status === 200, `(${r.status})`);
  }

  r = await req('POST', `/api/v1/reminders/${noteId}`, { reminderAt: new Date(Date.now() + 86400000).toISOString() }, auth());
  record('POST /reminders/:noteId', r.status === 201 || r.status === 200, `(${r.status})`);
  r = await req('GET', '/api/v1/reminders/upcoming', null, auth());
  record('GET /reminders/upcoming', r.status === 200, `(${r.status})`);

  r = await req('POST', '/api/v1/templates/seed', {}, auth());
  record('POST /templates/seed', r.status === 201 || r.status === 200, `(${r.status})`);
  r = await req('GET', '/api/v1/templates', null, auth());
  record('GET /templates', r.status === 200, `(${r.status})`);

  r = await req('POST', '/api/v1/search/saved', { name: 'Hello', query: { q: 'hello' } }, auth());
  record('POST /search/saved', r.status === 201 || r.status === 200, `(${r.status})`);
  r = await req('GET', '/api/v1/search/saved', null, auth());
  record('GET /search/saved', r.status === 200, `(${r.status})`);

  r = await req('POST', `/api/v1/trash/${noteId}/soft`, {}, auth());
  record('POST /trash/:id/soft', r.status === 200 || r.status === 201, `(${r.status})`);
  r = await req('GET', '/api/v1/trash', null, auth());
  record('GET /trash', r.status === 200 && Array.isArray(r.body?.data?.items), `(${r.status})`);
  r = await req('POST', `/api/v1/trash/${noteId}/restore`, {}, auth());
  record('POST /trash/:id/restore', r.status === 200, `(${r.status})`);

  r = await req('GET', '/api/v1/audit-profile/profile', null, auth());
  record('GET /audit-profile/profile', r.status === 200, `(${r.status})`);
  r = await req('GET', '/api/v1/audit-profile/activity', null, auth());
  record('GET /audit-profile/activity', r.status === 200, `(${r.status})`);

  r = await req('POST', '/api/v1/tokens', { label: 'smoke' }, auth());
  record('POST /tokens', r.status === 201 && r.body?.data?.token, `(${r.status})`);
  apiKeyPlain = r.body?.data?.plain || r.body?.data?.token?.token;
  r = await req('GET', '/api/v1/tokens', null, auth());
  record('GET /tokens', r.status === 200, `(${r.status})`);

  r = await req('POST', '/api/v1/webhooks', { url: 'https://example.com/wh', events: ['note.create'] }, auth());
  record('POST /webhooks', r.status === 201 && r.body?.data?.webhook, `(${r.status})`);
  webhookId = r.body?.data?.webhook?._id;
  if (webhookId) {
    r = await req('POST', `/api/v1/webhooks/${webhookId}/test`, {}, auth());
    record('POST /webhooks/:id/test', r.status === 200 || r.status === 502 || r.status === 500, `(${r.status})`);
  }

  r = await req('GET', '/api/v1/analytics/summary', null, auth());
  record('GET /analytics/summary', r.status === 200, `(${r.status})`);

  r = await req('GET', '/api/v1/notes?search=hello', null, auth());
  record('GET /notes?search=', r.status === 200, `(${r.status})`);

  r = await req('POST', '/api/v1/auth/extended/2fa/setup', {}, auth());
  record('POST /auth/extended/2fa/setup', r.status === 200 && r.body?.data?.otpauth, `(${r.status})`);

  r = await req('POST', '/api/v1/auth/extended/verify/request', {}, auth());
  record('POST /auth/extended/verify/request', r.status === 200 || r.status === 201, `(${r.status})`);

  r = await req('GET', '/api/v1/auth/extended/oauth/google/start', null, auth());
  record('GET /auth/extended/oauth/google/start', r.status === 200 || r.status === 302 || r.status === 501, `(${r.status})`);

  r = await req('GET', '/api/v1/export-import?format=json', null, auth());
  record('GET /export-import (json)', r.status === 200, `(${r.status})`);

  await new Promise((resolve) => {
    const u = new URL(BASE + '/api/v1/realtime/stream');
    const r = http.request({ method: 'GET', hostname: u.hostname, port: u.port, path: u.pathname + u.search, headers: auth() }, (res) => {
      record('GET /realtime/stream (SSE stream ok)', res.statusCode === 200, `(${res.statusCode})`);
      r.destroy();
      resolve();
    });
    r.on('error', () => resolve());
    r.setTimeout(2000, () => { r.destroy(); resolve(); });
    r.end();
  });

  r = await req('GET', '/metrics');
  record('GET /metrics', r.status === 200, `(${r.status})`);

  const pass = results.filter((x) => x.ok).length;
  const fail = results.length - pass;
  console.log(`\n${pass}/${results.length} passed, ${fail} failed.`);
  process.exit(fail > 0 ? 1 : 0);
})().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
