const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../src/app');
const { registerAndLogin } = require('../helpers/authHelper');

describe('User Integration Tests', () => {
  it('retrieves public user profile with stats and returns 400/404 appropriately', async () => {
    const { user } = await registerAndLogin({ username: 'profileuser' });

    const res = await request(app).get(`/v1/user/${user.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.username).toBe('profileuser');
    expect(res.body.data.user.stats).toEqual({
      postsCount: 0,
      followersCount: 0,
      followingCount: 0
    });

    const badId = await request(app).get('/v1/user/not-an-object-id');
    expect(badId.status).toBe(400);

    const notFound = await request(app).get(`/v1/user/${new mongoose.Types.ObjectId()}`);
    expect(notFound.status).toBe(404);
  });

  it('updates authenticated user profile and searches users', async () => {
    const { accessToken } = await registerAndLogin({ username: 'searchable1' });

    const update = await request(app)
      .patch('/v1/user/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ bio: 'Updated bio text' });
    expect(update.status).toBe(200);
    expect(update.body.data.user.bio).toBe('Updated bio text');

    const search = await request(app).get('/v1/user/search?q=searchable');
    expect(search.status).toBe(200);
    expect(search.body.data.users.length).toBe(1);
    expect(search.body.meta.total).toBe(1);
  });

  it('supports follow, duplicate follow prevention, paginated lists, and unfollow', async () => {
    const u1 = await registerAndLogin({ username: 'follower1' });
    const u2 = await registerAndLogin({ username: 'target2' });

    // Cannot follow self
    const selfFollow = await request(app)
      .post(`/v1/user/${u1.user.id}/follow`)
      .set('Authorization', `Bearer ${u1.accessToken}`);
    expect(selfFollow.status).toBe(400);

    // Follow target
    const follow = await request(app)
      .post(`/v1/user/${u2.user.id}/follow`)
      .set('Authorization', `Bearer ${u1.accessToken}`);
    expect(follow.status).toBe(200);

    // Duplicate follow rejected
    const dupFollow = await request(app)
      .post(`/v1/user/${u2.user.id}/follow`)
      .set('Authorization', `Bearer ${u1.accessToken}`);
    expect(dupFollow.status).toBe(400);

    // Paginated followers & following
    const followers = await request(app).get(`/v1/user/${u2.user.id}/followers?page=1&limit=10`);
    expect(followers.status).toBe(200);
    expect(followers.body.data.followers.length).toBe(1);

    const following = await request(app).get(`/v1/user/${u1.user.id}/following?page=1&limit=10`);
    expect(following.status).toBe(200);
    expect(following.body.data.following.length).toBe(1);

    // Unfollow
    const unfollow = await request(app)
      .post(`/v1/user/${u2.user.id}/unfollow`)
      .set('Authorization', `Bearer ${u1.accessToken}`);
    expect(unfollow.status).toBe(200);

    // Duplicate unfollow rejected
    const dupUnfollow = await request(app)
      .post(`/v1/user/${u2.user.id}/unfollow`)
      .set('Authorization', `Bearer ${u1.accessToken}`);
    expect(dupUnfollow.status).toBe(400);
  });
});
