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

describe('Health', () => {
  afterAll(async () => {
    try { await mongoose.disconnect(); } catch {  }
  });

  it('GET /health/live returns 200', async () => {
    const res = await request(app).get('/health/live');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('assigns a request id', async () => {
    const res = await request(app).get('/health/live');
    expect(res.headers['x-request-id']).toBeDefined();
  });

  it('redirects /health → /health/live', async () => {
    const res = await request(app).get('/health');
    expect([301, 308]).toContain(res.status);
  });
});

describe('Auth - security', () => {
  afterAll(async () => {
    try { await mongoose.disconnect(); } catch {  }
  });

  it('rejects login with object-style email (NoSQL injection probe)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: { $gt: '' }, password: 'whatever' });
    expect([400, 401]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });

  it('rejects refresh with empty body', async () => {
    const res = await request(app).post('/api/v1/auth/refresh').send({});
    expect(res.status).toBe(400);
  });

  it('rejects refresh with garbage token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: 'not.a.jwt' });
    expect([400, 401]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });

  it('sets baseline security headers', async () => {
    const res = await request(app).get('/health/live');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers['x-request-id']).toBeDefined();
  });
});