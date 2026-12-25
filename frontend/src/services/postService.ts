import { api } from '@/lib/api';
import { ApiResponse, CursorMeta, OffsetMeta, Post } from '@/types/api';

export const postService = {
  async getFeed(params: {
    cursor?: string | null;
    limit?: number;
    sort?: 'latest' | 'popular';
    author?: string;
  }) {
    const res = await api.get<ApiResponse<{ posts: Post[] }, CursorMeta>>('/v1/post/feed', {
      params: {
        limit: params.limit ?? 10,
        sort: params.sort ?? 'latest',
        ...(params.cursor ? { cursor: params.cursor } : {}),
        ...(params.author ? { author: params.author } : {})
      }
    });
    return { posts: res.data.data.posts, meta: res.data.meta! };
  },

  async getUserPosts(userId: string, page = 1, limit = 18) {
    const res = await api.get<ApiResponse<{ posts: Post[] }, OffsetMeta>>(
      `/v1/post/user/${userId}`,
      { params: { page, limit } }
    );
    return { posts: res.data.data.posts, meta: res.data.meta! };
  },

  async getPostById(id: string): Promise<Post> {
    const res = await api.get<ApiResponse<{ post: Post }>>(`/v1/post/${id}`);
    return res.data.data.post;
  },

  async createPost(input: { caption?: string; image?: string; mediaPublicId?: string }): Promise<Post> {
    const res = await api.post<ApiResponse<{ post: Post }>>('/v1/post', input);
    return res.data.data.post;
  },

  async updatePost(id: string, input: { caption?: string; image?: string }): Promise<Post> {
    const res = await api.put<ApiResponse<{ post: Post }>>(`/v1/post/${id}`, input);
    return res.data.data.post;
  },

  async deletePost(id: string): Promise<void> {
    await api.delete(`/v1/post/${id}`);
  },

  async toggleLike(id: string): Promise<{ liked: boolean; likesCount: number }> {
    const res = await api.post<ApiResponse<{ liked: boolean; likesCount: number }>>(
      `/v1/post/${id}/like`
    );
    return res.data.data;
  }
};
