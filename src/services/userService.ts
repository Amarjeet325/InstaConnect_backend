import { api } from '@/lib/api';
import { ApiResponse, OffsetMeta, User, UserProfile } from '@/types/api';

export const userService = {
  async getProfile(id: string): Promise<UserProfile> {
    const res = await api.get<ApiResponse<{ user: UserProfile }>>(`/v1/user/${id}`);
    return res.data.data.user;
  },

  async updateProfile(input: { username?: string; bio?: string; avatar?: string }): Promise<User> {
    const res = await api.patch<ApiResponse<{ user: User }>>('/v1/user/me', input);
    return res.data.data.user;
  },

  async searchUsers(q: string, page = 1, limit = 20) {
    const res = await api.get<ApiResponse<{ users: User[] }, OffsetMeta>>('/v1/user/search', {
      params: { q, page, limit }
    });
    return { users: res.data.data.users, meta: res.data.meta! };
  },

  async follow(id: string): Promise<void> {
    await api.post(`/v1/user/${id}/follow`);
  },

  async unfollow(id: string): Promise<void> {
    await api.post(`/v1/user/${id}/unfollow`);
  },

  async getFollowers(id: string, page = 1, limit = 20) {
    const res = await api.get<ApiResponse<{ followers: User[] }, OffsetMeta>>(
      `/v1/user/${id}/followers`,
      { params: { page, limit } }
    );
    return { users: res.data.data.followers, meta: res.data.meta! };
  },

  async getFollowing(id: string, page = 1, limit = 20) {
    const res = await api.get<ApiResponse<{ following: User[] }, OffsetMeta>>(
      `/v1/user/${id}/following`,
      { params: { page, limit } }
    );
    return { users: res.data.data.following, meta: res.data.meta! };
  }
};
