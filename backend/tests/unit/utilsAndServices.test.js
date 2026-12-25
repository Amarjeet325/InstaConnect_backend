const AppError = require('../../src/utils/AppError');
const { errorHandler } = require('../../src/middleware/errorHandler');
const { decodeCursor, encodeCursor } = require('../../src/utils/pagination');
const redisConfig = require('../../src/config/redis');
const cacheService = require('../../src/services/cacheService');

describe('Unit Tests: ErrorHandler, Pagination, and CacheService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('maps Mongoose, JWT, and Multer errors in errorHandler', () => {
    const makeRes = () => {
      const res = {};
      res.status = jest.fn().mockReturnValue(res);
      res.json = jest.fn().mockReturnValue(res);
      return res;
    };
    const req = { id: 'req-1', originalUrl: '/test' };

    const castRes = makeRes();
    errorHandler({ name: 'CastError', path: 'id', value: 'bad' }, req, castRes, jest.fn());
    expect(castRes.status).toHaveBeenCalledWith(400);

    const dupRes = makeRes();
    errorHandler({ code: 11000, keyValue: { email: 'a@b.com' } }, req, dupRes, jest.fn());
    expect(dupRes.status).toHaveBeenCalledWith(409);

    const valRes = makeRes();
    errorHandler(
      { name: 'ValidationError', errors: { a: { message: 'Invalid field' } } },
      req,
      valRes,
      jest.fn()
    );
    expect(valRes.status).toHaveBeenCalledWith(400);

    const jwtRes = makeRes();
    errorHandler({ name: 'JsonWebTokenError' }, req, jwtRes, jest.fn());
    expect(jwtRes.status).toHaveBeenCalledWith(401);

    const expRes = makeRes();
    errorHandler({ name: 'TokenExpiredError' }, req, expRes, jest.fn());
    expect(expRes.status).toHaveBeenCalledWith(401);

    const multerRes = makeRes();
    errorHandler({ name: 'MulterError', code: 'LIMIT_FILE_SIZE', message: 'Too large' }, req, multerRes, jest.fn());
    expect(multerRes.status).toHaveBeenCalledWith(413);
  });

  it('handles valid and invalid pagination cursors', () => {
    expect(encodeCursor(null)).toBeNull();
    expect(decodeCursor(null)).toBeNull();

    const cursor = encodeCursor({ _id: '507f1f77bcf86cd799439011', createdAt: new Date() });
    const decoded = decodeCursor(cursor);
    expect(decoded.id).toBe('507f1f77bcf86cd799439011');

    expect(() => decodeCursor('not-valid-base64-json')).toThrow(AppError);
    const badDateCursor = Buffer.from(
      JSON.stringify({ id: '1', createdAt: 'invalid-date' }),
      'utf8'
    ).toString('base64url');
    expect(() => decodeCursor(badDateCursor)).toThrow(AppError);
  });

  it('handles cacheService get/set/del/delByPrefix and Redis failure gracefully', async () => {
    const mockClient = {
      get: jest.fn().mockResolvedValue(JSON.stringify({ ok: true })),
      set: jest.fn().mockResolvedValue('OK'),
      del: jest.fn().mockResolvedValue(1),
      scan: jest.fn().mockResolvedValue(['0', ['feed:1:latest']])
    };
    jest.spyOn(redisConfig, 'getRedisClient').mockReturnValue(mockClient);

    expect(await cacheService.get('k1')).toEqual({ ok: true });
    expect(await cacheService.set('k1', { ok: true }, 30)).toBe(true);
    expect(await cacheService.del('k1')).toBe(true);
    expect(await cacheService.delByPrefix('feed:1:')).toBe(true);

    // Simulate Redis error
    mockClient.get.mockRejectedValueOnce(new Error('Redis down'));
    expect(await cacheService.get('k1')).toBeNull();

    mockClient.set.mockRejectedValueOnce(new Error('Redis down'));
    expect(await cacheService.set('k1', { ok: true })).toBe(false);
  });

  it('covers getUserPosts, popular feed sort, comment unlike, and not-found branches', async () => {
    const request = require('supertest');
    const mongoose = require('mongoose');
    const app = require('../../src/app');
    const { registerAndLogin } = require('../helpers/authHelper');

    const { user, accessToken } = await registerAndLogin({ username: 'branchuser' });
    const postRes = await request(app)
      .post('/v1/post')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ caption: 'Branch post' });
    const postId = postRes.body.data.post._id;

    const userPosts = await request(app).get(`/v1/post/user/${user.id}?page=1&limit=5`);
    expect(userPosts.status).toBe(200);
    expect(userPosts.body.data.posts.length).toBe(1);

    const popularFeed = await request(app)
      .get('/v1/post/feed?sort=popular&limit=5')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(popularFeed.status).toBe(200);

    const fakeId = new mongoose.Types.ObjectId();
    const missingPost = await request(app).get(`/v1/post/${fakeId}`);
    expect(missingPost.status).toBe(404);

    const commentRes = await request(app)
      .post(`/v1/comment/${postId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ text: 'Like/unlike me' });
    const commentId = commentRes.body.data.comment._id;

    await request(app)
      .post(`/v1/comment/like/${commentId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    const unlikeComment = await request(app)
      .post(`/v1/comment/like/${commentId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(unlikeComment.status).toBe(200);
    expect(unlikeComment.body.data.liked).toBe(false);
  });
});
