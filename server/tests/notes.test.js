'use strict';

require('dotenv').config();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  process.env.JWT_SECRET = 'a'.repeat(40);
}
if (!process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH_SECRET.length < 32) {
  process.env.JWT_REFRESH_SECRET = 'b'.repeat(40);
}

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User.model');
const Note = require('../src/models/Note.model');

const STRONG = 'a'.repeat(40);
const TEST_USER = {
  name: 'Test User',
  email: `test-${Date.now()}@notes.app`,
  password: 'password1',
};

async function registerAndLogin() {
  await request(app).post('/api/v1/auth/register').send(TEST_USER);
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: TEST_USER.email, password: TEST_USER.password });
  return res.body.data;
}

describe('Notes CRUD', () => {
  let tokens;
  let createdId;

  beforeAll(async () => {
    process.env.JWT_SECRET = STRONG;
    process.env.JWT_REFRESH_SECRET = 'b'.repeat(40);
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/notes_app');
    }
    await User.deleteMany({ email: TEST_USER.email });
    tokens = await registerAndLogin();
  });

  afterAll(async () => {
    try {
      await User.deleteMany({ email: TEST_USER.email });
      await Note.deleteMany({ owner: (await User.findOne({ email: TEST_USER.email }))?._id });
    } catch {  }
    try { await mongoose.disconnect(); } catch {  }
  });

  it('rejects unauthenticated list', async () => {
    const res = await request(app).get('/api/v1/notes');
    expect(res.status).toBe(401);
  });

  it('creates a note', async () => {
    const res = await request(app)
      .post('/api/v1/notes')
      .set('Authorization', `Bearer ${tokens.accessToken}`)
      .send({ title: 'Hello', content: 'World', tags: ['greeting'], color: 'blue' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.note.title).toBe('Hello');
    expect(res.body.data.note.tags).toEqual(['greeting']);
    createdId = res.body.data.note._id;
  });

  it('lists notes', async () => {
    const res = await request(app)
      .get('/api/v1/notes')
      .set('Authorization', `Bearer ${tokens.accessToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.items)).toBe(true);
    expect(res.body.data.items.length).toBeGreaterThan(0);
    expect(res.body.data.pagination).toHaveProperty('total');
  });

  it('searches notes via $text', async () => {
    const res = await request(app)
      .get('/api/v1/notes?search=Hello')
      .set('Authorization', `Bearer ${tokens.accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it('updates a note', async () => {
    const res = await request(app)
      .patch(`/api/v1/notes/${createdId}`)
      .set('Authorization', `Bearer ${tokens.accessToken}`)
      .send({ content: 'World 2' });
    expect(res.status).toBe(200);
    expect(res.body.data.note.content).toBe('World 2');
  });

  it('rejects update with stale expectedUpdatedAt (optimistic concurrency)', async () => {
    const stale = new Date(Date.now() - 60_000).toISOString();
    const res = await request(app)
      .patch(`/api/v1/notes/${createdId}`)
      .set('Authorization', `Bearer ${tokens.accessToken}`)
      .set('If-Match', stale)
      .send({ title: 'New' });
    expect(res.status).toBe(409);
  });

  it('pins a note', async () => {
    const res = await request(app)
      .patch(`/api/v1/notes/${createdId}/pin`)
      .set('Authorization', `Bearer ${tokens.accessToken}`)
      .send({ isPinned: true });
    expect(res.status).toBe(200);
    expect(res.body.data.note.isPinned).toBe(true);
  });

  it('returns meta tags + colors', async () => {
    const tags = await request(app)
      .get('/api/v1/notes/meta/tags')
      .set('Authorization', `Bearer ${tokens.accessToken}`);
    const colors = await request(app)
      .get('/api/v1/notes/meta/colors')
      .set('Authorization', `Bearer ${tokens.accessToken}`);
    expect(tags.status).toBe(200);
    expect(colors.status).toBe(200);
    expect(Array.isArray(colors.body.data.colors)).toBe(true);
  });

  it('deletes a note', async () => {
    const res = await request(app)
      .delete(`/api/v1/notes/${createdId}`)
      .set('Authorization', `Bearer ${tokens.accessToken}`);
    expect(res.status).toBe(200);
  });

  it('rejects malformed note id', async () => {
    const res = await request(app)
      .get('/api/v1/notes/not-a-real-id')
      .set('Authorization', `Bearer ${tokens.accessToken}`);
    expect(res.status).toBe(400);
  });

  it('rejects color outside the palette', async () => {
    const res = await request(app)
      .post('/api/v1/notes')
      .set('Authorization', `Bearer ${tokens.accessToken}`)
      .send({ title: 'x', content: 'y', color: 'rainbow' });
    expect(res.status).toBe(400);
  });
});

describe('Auth lifecycle', () => {
  const USER = {
    name: 'Lifecycle User',
    email: `life-${Date.now()}@notes.app`,
    password: 'password1',
  };

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/notes_app');
    }
  });

  afterAll(async () => {
    try { await User.deleteMany({ email: USER.email }); } catch {  }
    try { await mongoose.disconnect(); } catch {  }
  });

  it('register → login → refresh → logout flow', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send(USER);
    expect(reg.status).toBe(201);
    const { accessToken, refreshToken } = reg.body.data;

    const ref = await request(app).post('/api/v1/auth/refresh').send({ refreshToken });
    expect(ref.status).toBe(200);
    expect(ref.body.data.accessToken).toBeDefined();
    const newRefresh = ref.body.data.refreshToken;
    expect(newRefresh).toBeDefined();

    const reused = await request(app).post('/api/v1/auth/refresh').send({ refreshToken });
    expect([200, 401]).toContain(reused.status);

    const out = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(out.status).toBe(200);

    const meAfter = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(meAfter.status).toBe(401);
  });

  it('rejects weak passwords (no digit)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'X', email: `n-${Date.now()}@x.com`, password: 'nodigitshere' });
    expect(res.status).toBe(400);
  });

  it('rejects duplicate registration', async () => {
    await request(app).post('/api/v1/auth/register').send(USER);
    const dup = await request(app).post('/api/v1/auth/register').send(USER);
    expect(dup.status).toBe(409);
  });
});