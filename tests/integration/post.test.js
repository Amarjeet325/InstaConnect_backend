const request = require('supertest');
const app = require('../../src/app');
const Comment = require('../../src/models/Comment');
const { registerAndLogin } = require('../helpers/authHelper');

describe('Post & Feed Integration Tests', () => {
  it('creates, retrieves, updates, and deletes a post with ownership enforcement', async () => {
    const owner = await registerAndLogin({ username: 'postowner' });
    const other = await registerAndLogin({ username: 'otheruser' });

    // Validation rejects empty post
    const empty = await request(app)
      .post('/v1/post')
      .set('Authorization', `Bearer ${owner.accessToken}`)
      .send({});
    expect(empty.status).toBe(400);

    const created = await request(app)
      .post('/v1/post')
      .set('Authorization', `Bearer ${owner.accessToken}`)
      .send({ caption: 'First post!', image: 'https://example.com/pic.jpg' });
    expect(created.status).toBe(201);
    const postId = created.body.data.post._id;

    // Get post
    const fetched = await request(app).get(`/v1/post/${postId}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.data.post.caption).toBe('First post!');

    // Other user cannot update
    const forbiddenUpdate = await request(app)
      .put(`/v1/post/${postId}`)
      .set('Authorization', `Bearer ${other.accessToken}`)
      .send({ caption: 'Hacked' });
    expect(forbiddenUpdate.status).toBe(403);

    // Owner updates
    const updated = await request(app)
      .put(`/v1/post/${postId}`)
      .set('Authorization', `Bearer ${owner.accessToken}`)
      .send({ caption: 'Updated post!' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.post.caption).toBe('Updated post!');

    // Add a comment then delete post to verify cascade delete
    await request(app)
      .post(`/v1/comment/${postId}`)
      .set('Authorization', `Bearer ${other.accessToken}`)
      .send({ text: 'Nice!' });
    expect(await Comment.countDocuments({ post: postId })).toBe(1);

    // Other user cannot delete
    const forbiddenDel = await request(app)
      .delete(`/v1/post/${postId}`)
      .set('Authorization', `Bearer ${other.accessToken}`);
    expect(forbiddenDel.status).toBe(403);

    // Owner deletes
    const deleted = await request(app)
      .delete(`/v1/post/${postId}`)
      .set('Authorization', `Bearer ${owner.accessToken}`);
    expect(deleted.status).toBe(200);
    expect(await Comment.countDocuments({ post: postId })).toBe(0);
  });

  it('toggles likes atomically on a post', async () => {
    const owner = await registerAndLogin();
    const created = await request(app)
      .post('/v1/post')
      .set('Authorization', `Bearer ${owner.accessToken}`)
      .send({ caption: 'Likeable post' });
    const postId = created.body.data.post._id;

    const like1 = await request(app)
      .post(`/v1/post/${postId}/like`)
      .set('Authorization', `Bearer ${owner.accessToken}`);
    expect(like1.status).toBe(200);
    expect(like1.body.data).toEqual({ liked: true, likesCount: 1 });

    const like2 = await request(app)
      .post(`/v1/post/${postId}/like`)
      .set('Authorization', `Bearer ${owner.accessToken}`);
    expect(like2.status).toBe(200);
    expect(like2.body.data).toEqual({ liked: false, likesCount: 0 });
  });

  it('returns personalized feed with cursor-based pagination', async () => {
    const u1 = await registerAndLogin({ username: 'feeduser1' });
    const u2 = await registerAndLogin({ username: 'feeduser2' });
    const u3 = await registerAndLogin({ username: 'stranger3' });

    // u1 follows u2, not u3
    await request(app)
      .post(`/v1/user/${u2.user.id}/follow`)
      .set('Authorization', `Bearer ${u1.accessToken}`);

    // u2 creates 3 posts, u3 creates 1 post
    for (let i = 1; i <= 3; i += 1) {
      await request(app)
        .post('/v1/post')
        .set('Authorization', `Bearer ${u2.accessToken}`)
        .send({ caption: `u2 post ${i}` });
    }
    await request(app)
      .post('/v1/post')
      .set('Authorization', `Bearer ${u3.accessToken}`)
      .send({ caption: 'u3 stranger post' });

    // Unauthenticated feed rejected
    const unauth = await request(app).get('/v1/post/feed');
    expect(unauth.status).toBe(401);

    // Page 1 (limit 2)
    const page1 = await request(app)
      .get('/v1/post/feed?limit=2')
      .set('Authorization', `Bearer ${u1.accessToken}`);
    expect(page1.status).toBe(200);
    expect(page1.body.data.posts.length).toBe(2);
    expect(page1.body.meta.hasMore).toBe(true);
    expect(page1.body.meta.nextCursor).toBeDefined();

    // Page 2 using cursor
    const page2 = await request(app)
      .get(`/v1/post/feed?limit=2&cursor=${page1.body.meta.nextCursor}`)
      .set('Authorization', `Bearer ${u1.accessToken}`);
    expect(page2.status).toBe(200);
    expect(page2.body.data.posts.length).toBe(1);
    expect(page2.body.meta.hasMore).toBe(false);
    // Stranger's post must not appear
    expect(page2.body.data.posts.some((p) => p.caption === 'u3 stranger post')).toBe(false);
  });
});
