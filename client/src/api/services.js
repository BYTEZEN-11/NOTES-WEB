import api from './client.js';

export const authService = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const noteService = {
  list: (params) => api.get('/notes', { params }).then((r) => r.data),
  get: (id) => api.get(`/notes/${id}`).then((r) => r.data),
  create: (data) => api.post('/notes', data).then((r) => r.data),
  update: (id, data, headers) => api.patch(`/notes/${id}`, data, { headers }).then((r) => r.data),
  pin: (id, isPinned) => api.patch(`/notes/${id}/pin`, { isPinned }).then((r) => r.data),
  remove: (id) => api.delete(`/notes/${id}`).then((r) => r.data),
  tags: () => api.get('/notes/meta/tags').then((r) => r.data),
  colors: () => api.get('/notes/meta/colors').then((r) => r.data),
};

export const folderService = {
  list: () => api.get('/folders').then((r) => r.data),
  create: (data) => api.post('/folders', data).then((r) => r.data),
  update: (id, data) => api.patch(`/folders/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/folders/${id}`).then((r) => r.data),
};

export const templateService = {
  list: () => api.get('/templates').then((r) => r.data),
  create: (data) => api.post('/templates', data).then((r) => r.data),
  update: (id, data) => api.patch(`/templates/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/templates/${id}`).then((r) => r.data),
  seed: () => api.post('/templates/seed').then((r) => r.data),
};

export const exportService = {
  notes: (format = 'json') => api.get('/export-import', { params: { format }, responseType: 'blob' }).then((r) => r.data),
  import: (formData) => api.post('/export-import/imports', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
};

export const shareService = {
  create: (noteId, opts) => api.post(`/shares`, { noteId, ...opts }).then((r) => r.data),
  list: (noteId) => api.get('/shares', { params: { noteId } }).then((r) => r.data),
  remove: (id) => api.delete(`/shares/${id}`).then((r) => r.data),
  publicGet: (slug) => api.get(`/shares/public/${slug}`).then((r) => r.data),
};

export const attachmentService = {
  upload: (noteId, file, onProgress) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post(`/attachments/${noteId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' }, onUploadProgress: onProgress }).then((r) => r.data);
  },
  list: (noteId) => api.get(`/attachments/note/${noteId}`).then((r) => r.data),
  remove: (id) => api.delete(`/attachments/${id}`).then((r) => r.data),
};

export const reminderService = {
  set: (noteId, reminderAt) => api.post(`/reminders/${noteId}`, { reminderAt }).then((r) => r.data),
  clear: (noteId) => api.delete(`/reminders/${noteId}`).then((r) => r.data),
  upcoming: () => api.get('/reminders/upcoming').then((r) => r.data),
};

export const versionService = {
  list: (noteId) => api.get('/versions', { params: { noteId } }).then((r) => r.data),
  restore: (id) => api.post(`/versions/${id}/restore`).then((r) => r.data),
};

export const trashService = {
  list: () => api.get('/trash').then((r) => r.data),
  restore: (id) => api.post(`/trash/${id}/restore`).then((r) => r.data),
  remove: (id) => api.delete(`/trash/${id}`).then((r) => r.data),
  empty: () => api.post('/trash/empty').then((r) => r.data),
  softDelete: (id) => api.post(`/trash/${id}/soft`).then((r) => r.data),
};

export const savedSearchService = {
  list: () => api.get('/search/saved').then((r) => r.data),
  create: (data) => api.post('/search/saved', data).then((r) => r.data),
  remove: (id) => api.delete(`/search/saved/${id}`).then((r) => r.data),
};

export const activityService = {
  list: (params) => api.get('/audit-profile/activity', { params }).then((r) => r.data),
};

export const profileService = {
  get: () => api.get('/audit-profile/profile').then((r) => r.data),
  update: (data) => api.patch('/audit-profile/profile', data).then((r) => r.data),
  changePassword: (data) => api.post('/audit-profile/profile/password', data).then((r) => r.data),
};

export const apiKeyService = {
  list: () => api.get('/tokens').then((r) => r.data),
  create: (data) => api.post('/tokens', data).then((r) => r.data),
  remove: (id) => api.delete(`/tokens/${id}`).then((r) => r.data),
};

export const webhookService = {
  list: () => api.get('/webhooks').then((r) => r.data),
  create: (data) => api.post('/webhooks', data).then((r) => r.data),
  remove: (id) => api.delete(`/webhooks/${id}`).then((r) => r.data),
  test: (id) => api.post(`/webhooks/${id}/test`).then((r) => r.data),
};

export const analyticsService = {
  summary: () => api.get('/analytics/summary').then((r) => r.data),
};

export const adminService = {
  users: () => api.get('/analytics/admin/users').then((r) => r.data),
  setRole: (id, role) => api.patch(`/analytics/admin/users/${id}/role`, { role }).then((r) => r.data),
  flags: () => api.get('/analytics/admin/flags').then((r) => r.data),
};

export const oauthService = {
  startUrl: (provider) => api.get(`/auth/extended/oauth/${provider}/start`).then((r) => r.data),
  link: (provider) => api.post(`/auth/extended/oauth/${provider}/link`).then((r) => r.data),
};

export const twoFactorService = {
  setup: () => api.post('/auth/extended/2fa/setup').then((r) => r.data),
  verify: (code) => api.post('/auth/extended/2fa/verify', { code }).then((r) => r.data),
  disable: (code) => api.post('/auth/extended/2fa/disable', { code }).then((r) => r.data),
};

export const emailVerifyService = {
  request: () => api.post('/auth/extended/verify/request').then((r) => r.data),
  verify: (token) => api.get(`/auth/extended/verify/${token}`).then((r) => r.data),
};

export const passwordResetService = {
  request: (email) => api.post('/auth/extended/password/reset/request', { email }).then((r) => r.data),
  confirm: (token, password) => api.post('/auth/extended/password/reset/confirm', { token, password }).then((r) => r.data),
};
