import { api } from '@/lib/api';
import { ApiResponse, Comment, OffsetMeta } from '@/types/api';

export const commentService = {
  async getPostComments(postId: string, page = 1, limit = 20) {
    const res = await api.get<ApiResponse<{ comments: Comment[] }, OffsetMeta>>(
      `/v1/comment/${postId}`,
      { params: { page, limit } }
    );
    return { comments: res.data.data.comments, meta: res.data.meta! };
  },

  async createComment(postId: string, text: string): Promise<Comment> {
    const res = await api.post<ApiResponse<{ comment: Comment }>>(`/v1/comment/${postId}`, {
      text
    });
    return res.data.data.comment;
  },

  async updateComment(id: string, text: string): Promise<Comment> {
    const res = await api.put<ApiResponse<{ comment: Comment }>>(`/v1/comment/${id}`, { text });
    return res.data.data.comment;
  },

  async deleteComment(id: string): Promise<void> {
    await api.delete(`/v1/comment/${id}`);
  },

  async toggleLike(id: string): Promise<{ liked: boolean; likesCount: number }> {
    const res = await api.post<ApiResponse<{ liked: boolean; likesCount: number }>>(
      `/v1/comment/like/${id}`
    );
    return res.data.data;
  }
};
