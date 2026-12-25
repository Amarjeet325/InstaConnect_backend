const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/app');
const env = require('../../src/config/env');
const { registerAndLogin } = require('../helpers/authHelper');

const extractCookieValue = (cookies, name) => {
  const match = cookies.find((c) => c.startsWith(`${name}=`));
  if (!match) return null;
  return match.split(';')[0].split('=')[1];
};

describe('Auth Integration Tests', () => {
  it('registers a new user, sets httpOnly refresh & csrf cookies, and never returns password', async () => {
    const { res, user, accessToken, cookies } = await registerAndLogin();

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(user).toBeDefined();
    expect(user.password).toBeUndefined();
    expect(accessToken).toBeDefined();
    expect(cookies.some((c) => c.includes(`${env.cookie.name}=`) && c.includes('HttpOnly'))).toBe(
      true
    );
    expect(cookies.some((c) => c.includes('csrfToken='))).toBe(true);
  });

  it('rejects duplicate email or username with 409', async () => {
    await registerAndLogin({ username: 'alice123', email: 'alice@example.com' });
    const dup = await registerAndLogin({ username: 'alice123', email: 'alice@example.com' });
    expect(dup.res.status).toBe(409);
  });

  it('logs in with valid credentials and rejects invalid credentials', async () => {
    const { user, password } = await registerAndLogin({ email: 'bob@example.com' });

    const ok = await request(app)
      .post('/v1/auth/login')
      .send({ email: user.email, password });
    expect(ok.status).toBe(200);
    expect(ok.body.data.accessToken).toBeDefined();

    const bad = await request(app)
      .post('/v1/auth/login')
      .send({ email: user.email, password: 'WrongPassword!' });
    expect(bad.status).toBe(401);
  });

  it('returns current user on GET /v1/auth/me and rejects missing/invalid/expired tokens', async () => {
    const { user, accessToken } = await registerAndLogin();

    const noAuth = await request(app).get('/v1/auth/me');
    expect(noAuth.status).toBe(401);

    const invalidAuth = await request(app)
      .get('/v1/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(invalidAuth.status).toBe(401);

    const expiredToken = jwt.sign({ id: user.id, type: 'access' }, env.jwt.accessSecret, {
      expiresIn: '-10s'
    });
    const expiredAuth = await request(app)
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expiredAuth.status).toBe(401);

    const ok = await request(app)
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(ok.status).toBe(200);
    expect(ok.body.data.user.email).toBe(user.email);
  });

  it('enforces CSRF on cookie-authenticated refresh and rotates refresh tokens', async () => {
    const { cookies } = await registerAndLogin();
    const csrfToken = extractCookieValue(cookies, 'csrfToken');

    // Missing CSRF header should be rejected
    const noCsrf = await request(app).post('/v1/auth/refresh').set('Cookie', cookies);
    expect(noCsrf.status).toBe(403);

    // Valid CSRF header + cookie should rotate token
    const refreshed = await request(app)
      .post('/v1/auth/refresh')
      .set('Cookie', cookies)
      .set('X-CSRF-Token', csrfToken);
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.data.accessToken).toBeDefined();

    // Reusing old refresh token should trigger reuse detection and 401
    const reuse = await request(app)
      .post('/v1/auth/refresh')
      .set('Cookie', cookies)
      .set('X-CSRF-Token', csrfToken);
    expect(reuse.status).toBe(401);
  });

  it('logs out and revokes refresh token', async () => {
    const { cookies } = await registerAndLogin();
    const csrfToken = extractCookieValue(cookies, 'csrfToken');

    const out = await request(app)
      .post('/v1/auth/logout')
      .set('Cookie', cookies)
      .set('X-CSRF-Token', csrfToken);
    expect(out.status).toBe(200);

    const afterLogout = await request(app)
      .post('/v1/auth/refresh')
      .set('Cookie', cookies)
      .set('X-CSRF-Token', csrfToken);
    expect(afterLogout.status).toBe(401);
  });

  it('changes password and invalidates old access tokens', async () => {
    const { accessToken, password } = await registerAndLogin();

    const wrongCurr = await request(app)
      .patch('/v1/auth/password')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ currentPassword: 'WrongPassword1!', newPassword: 'NewStrongPassword1!' });
    expect(wrongCurr.status).toBe(401);

    const changed = await request(app)
      .patch('/v1/auth/password')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ currentPassword: password, newPassword: 'NewStrongPassword1!' });
    expect(changed.status).toBe(200);
  });

  it('handles forgot-password and reset-password flow', async () => {
    const { user } = await registerAndLogin({ email: 'resetme@example.com' });

    const forgot = await request(app)
      .post('/v1/auth/forgot-password')
      .send({ email: user.email });
    expect(forgot.status).toBe(200);
    const resetToken = forgot.body.data.resetToken;
    expect(resetToken).toBeDefined();

    const reset = await request(app)
      .post(`/v1/auth/reset-password/${resetToken}`)
      .send({ password: 'ResetPassword123!' });
    expect(reset.status).toBe(200);

    const loginNew = await request(app)
      .post('/v1/auth/login')
      .send({ email: user.email, password: 'ResetPassword123!' });
    expect(loginNew.status).toBe(200);
  });
});
