'use strict';

const MODULE = '../src/utils/token.util.js';

describe('token.util secret validation', () => {
  const originalSecret = process.env.JWT_SECRET;
  const originalRefreshSecret = process.env.JWT_REFRESH_SECRET;

  afterEach(() => {
    if (originalSecret !== undefined) process.env.JWT_SECRET = originalSecret;
    else delete process.env.JWT_SECRET;

    if (originalRefreshSecret !== undefined) process.env.JWT_REFRESH_SECRET = originalRefreshSecret;
    else delete process.env.JWT_REFRESH_SECRET;

    jest.resetModules();
  });

  function loadWithEnv(env) {
    jest.resetModules();
    if (env.JWT_SECRET !== undefined) process.env.JWT_SECRET = env.JWT_SECRET;
    if (env.JWT_REFRESH_SECRET !== undefined) process.env.JWT_REFRESH_SECRET = env.JWT_REFRESH_SECRET;
    try {
      require(MODULE);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  test('refuses to load if JWT_SECRET is missing', () => {
    const r = loadWithEnv({
      JWT_SECRET: '',
      JWT_REFRESH_SECRET: 'a'.repeat(40),
    });
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/JWT_SECRET/);
  });

  test('refuses to load if JWT_SECRET is too short', () => {
    const r = loadWithEnv({
      JWT_SECRET: 'short',
      JWT_REFRESH_SECRET: 'a'.repeat(40),
    });
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/at least 32/);
  });

  test('refuses placeholder secrets', () => {
    const r = loadWithEnv({
      JWT_SECRET: 'replace_with_a_long_random_string',
      JWT_REFRESH_SECRET: 'a'.repeat(40),
    });
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/placeholder/i);
  });

  test('refuses secrets that look like the default dev secret', () => {
    const r = loadWithEnv({
      JWT_SECRET: 'dev_access_secret_must_be_replaced_with_long_random_value',
      JWT_REFRESH_SECRET: 'a'.repeat(40),
    });
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/placeholder/i);
  });

  test('accepts a secret containing the word "secret" as a substring', () => {
    const r = loadWithEnv({
      JWT_SECRET: 'a'.repeat(32) + 'secret' + 'b'.repeat(8),
      JWT_REFRESH_SECRET: 'b'.repeat(40),
    });
    expect(r.ok).toBe(true);
  });

  test('accepts a strong random secret', () => {
    const r = loadWithEnv({
      JWT_SECRET: 'a'.repeat(40),
      JWT_REFRESH_SECRET: 'b'.repeat(40),
    });
    expect(r.ok).toBe(true);
  });
});
