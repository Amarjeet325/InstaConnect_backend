const request = require('supertest');
const app = require('../../src/app');
const Post = require('../../src/models/Post');
const { registerAndLogin } = require('../helpers/authHelper');

describe('Comment Integration Tests', () => {
  it('creates, paginates, updates, likes, and deletes comments while keeping Post consistent', async () => {
    const owner = await registerAndLogin({ username: 'cowner' });
    const commenter = await registerAndLogin({ username: 'commenter' });

    const postRes = await request(app)
      .post('/v1/post')
      .set('Authorization', `Bearer ${owner.accessToken}`)
      .send({ caption: 'Post for comments' });
    const postId = postRes.body.data.post._id;

    // Create comment
    const createRes = await request(app)
      .post(`/v1/comment/${postId}`)
      .set('Authorization', `Bearer ${commenter.accessToken}`)
      .send({ text: 'Great post!' });
    expect(createRes.status).toBe(201);
    const commentId = createRes.body.data.comment._id;

    let postDoc = await Post.findById(postId);
    expect(postDoc.commentsCount).toBe(1);
    expect(postDoc.comments.map(String)).toContain(commentId);

    // Get paginated comments
    const listRes = await request(app).get(`/v1/comment/${postId}?page=1&limit=10`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.comments.length).toBe(1);

    // Toggle like on comment
    const likeRes = await request(app)
      .post(`/v1/comment/like/${commentId}`)
      .set('Authorization', `Bearer ${owner.accessToken}`);
    expect(likeRes.status).toBe(200);
    expect(likeRes.body.data.liked).toBe(true);

    // Non-owner cannot update or delete
    const forbiddenUpdate = await request(app)
      .put(`/v1/comment/${commentId}`)
      .set('Authorization', `Bearer ${owner.accessToken}`)
      .send({ text: 'Unauthorized edit' });
    expect(forbiddenUpdate.status).toBe(403);

    // Owner updates comment
    const updateRes = await request(app)
      .put(`/v1/comment/${commentId}`)
      .set('Authorization', `Bearer ${commenter.accessToken}`)
      .send({ text: 'Edited comment' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.comment.text).toBe('Edited comment');

    // Owner deletes comment
    const deleteRes = await request(app)
      .delete(`/v1/comment/${commentId}`)
      .set('Authorization', `Bearer ${commenter.accessToken}`);
    expect(deleteRes.status).toBe(200);

    postDoc = await Post.findById(postId);
    expect(postDoc.commentsCount).toBe(0);
    expect(postDoc.comments.length).toBe(0);
  });
});
