const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../../src/app');
const cloudinary = require('../../src/config/cloudinary');
const env = require('../../src/config/env');
const { registerAndLogin } = require('../helpers/authHelper');

describe('Upload Integration Tests', () => {
  const originalCloudinary = { ...env.cloudinary };

  beforeEach(() => {
    env.cloudinary.cloudName = 'test_cloud';
    env.cloudinary.apiKey = 'test_key';
    env.cloudinary.apiSecret = 'test_secret';
  });

  afterEach(() => {
    Object.assign(env.cloudinary, originalCloudinary);
    jest.restoreAllMocks();
  });

  it('rejects unauthenticated uploads with 401', async () => {
    const res = await request(app).post('/v1/upload');
    expect(res.status).toBe(401);
  });

  it('rejects missing file with 400 and unsupported MIME type with 400', async () => {
    const { accessToken } = await registerAndLogin();

    const noFile = await request(app)
      .post('/v1/upload')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(noFile.status).toBe(400);

    const badMime = await request(app)
      .post('/v1/upload')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('file', Buffer.from('plain text'), {
        filename: 'test.txt',
        contentType: 'text/plain'
      });
    expect(badMime.status).toBe(400);
  });

  it('uploads valid image via mocked Cloudinary and cleans up temp file on both success and failure', async () => {
    const { accessToken } = await registerAndLogin();
    const uploadDir = path.join(process.cwd(), 'tmp', 'uploads');

    const uploadSpy = jest.spyOn(cloudinary.uploader, 'upload').mockResolvedValue({
      public_id: 'instaconnect/uploads/mock123',
      secure_url: 'https://res.cloudinary.com/test/image/upload/mock123.png',
      resource_type: 'image',
      bytes: 123
    });

    const okRes = await request(app)
      .post('/v1/upload')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('file', Buffer.from([0x89, 0x50, 0x4e, 0x47]), {
        filename: 'photo.png',
        contentType: 'image/png'
      });

    expect(okRes.status).toBe(200);
    expect(okRes.body.data.url).toContain('https://res.cloudinary.com/');
    expect(uploadSpy).toHaveBeenCalledTimes(1);
    expect(fs.readdirSync(uploadDir).length).toBe(0);

    // Simulate Cloudinary failure and verify temp file is still deleted
    uploadSpy.mockRejectedValueOnce(new Error('Cloudinary outage'));
    const failRes = await request(app)
      .post('/v1/upload')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('file', Buffer.from([0x89, 0x50, 0x4e, 0x47]), {
        filename: 'photo2.png',
        contentType: 'image/png'
      });

    expect(failRes.status).toBe(500);
    expect(fs.readdirSync(uploadDir).length).toBe(0);
  });

  it('deletes media from Cloudinary', async () => {
    const { accessToken } = await registerAndLogin();
    jest.spyOn(cloudinary.uploader, 'destroy').mockResolvedValue({ result: 'ok' });

    const res = await request(app)
      .delete('/v1/upload/mock123')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.result).toBe('ok');
  });
});
