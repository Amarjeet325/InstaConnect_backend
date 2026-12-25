const request = require('supertest');
const app = require('../../src/app');

const registerAndLogin = async (overrides = {}) => {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 10000)}`;
  const payload = {
    username: overrides.username || `user${suffix}`,
    email: overrides.email || `user${suffix}@example.com`,
    password: overrides.password || 'StrongPass123!',
    bio: overrides.bio || 'Test bio'
  };

  const res = await request(app).post('/v1/auth/signup').send(payload);
  return {
    res,
    user: res.body?.data?.user,
    accessToken: res.body?.data?.accessToken,
    cookies: res.headers['set-cookie'] || [],
    password: payload.password
  };
};

module.exports = { registerAndLogin };
