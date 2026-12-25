const request = require('supertest');
const express = require('express');
const app = require('../../src/app');
const { sanitizeObject } = require('../../src/middleware/sanitize');
const { createLimiter } = require('../../src/middleware/rateLimiter');

describe('Security, Health & Error Handling Tests', () => {
  it('returns 200 on /health and /ready when MongoDB is connected', async () => {
    const health = await request(app).get('/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');
    expect(health.headers['x-request-id']).toBeDefined();

    const ready = await request(app).get('/ready');
    expect(ready.status).toBe(200);
    expect(ready.body.checks.mongodb).toBe('connected');
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/v1/nonexistent-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('strips NoSQL injection operators ($ and .) from input objects', () => {
    const dirty = {
      email: { $gt: '' },
      nested: { 'user.password': 'hack', safe: 'ok' },
      arr: [{ $ne: null }, { ok: 1 }]
    };
    const clean = sanitizeObject(dirty);
    expect(clean.email.$gt).toBeUndefined();
    expect(clean.nested['user.password']).toBeUndefined();
    expect(clean.nested.safe).toBe('ok');
    expect(clean.arr[0].$ne).toBeUndefined();
    expect(clean.arr[1].ok).toBe(1);
  });

  it('enforces rate limiting when max requests exceeded', async () => {
    const testApp = express();
    testApp.use(createLimiter({ windowMs: 60000, max: 2, prefix: 'rl:test:' }));
    testApp.get('/ping', (req, res) => res.json({ ok: true }));

    await request(testApp).get('/ping').expect(200);
    await request(testApp).get('/ping').expect(200);
    const blocked = await request(testApp).get('/ping');
    expect(blocked.status).toBe(429);
    expect(blocked.body.success).toBe(false);
  });
});
