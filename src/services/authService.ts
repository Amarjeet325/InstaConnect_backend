import { api } from '@/lib/api';
import { ApiResponse, User } from '@/types/api';

export interface AuthPayload {
  user: User;
  accessToken: string;
}

export const authService = {
  async signup(input: {
    username: string;
    email: string;
    password: string;
    bio?: string;
    avatar?: string;
  }): Promise<AuthPayload> {
    const res = await api.post<ApiResponse<AuthPayload>>('/v1/auth/signup', input);
    return res.data.data;
  },

  async login(input: { email: string; password: string }): Promise<AuthPayload> {
    const res = await api.post<ApiResponse<AuthPayload>>('/v1/auth/login', input);
    return res.data.data;
  },

  async refresh(): Promise<AuthPayload> {
    const res = await api.post<ApiResponse<AuthPayload>>('/v1/auth/refresh');
    return res.data.data;
  },

  async logout(): Promise<void> {
    await api.post('/v1/auth/logout');
  },

  async me(): Promise<User> {
    const res = await api.get<ApiResponse<{ user: User }>>('/v1/auth/me');
    return res.data.data.user;
  },

  async changePassword(input: { currentPassword: string; newPassword: string }): Promise<void> {
    await api.patch('/v1/auth/password', input);
  },

  async forgotPassword(email: string): Promise<{ resetToken?: string } | null> {
    const res = await api.post<ApiResponse<{ resetToken?: string } | null>>(
      '/v1/auth/forgot-password',
      { email }
    );
    return res.data.data ?? null;
  },

  async resetPassword(token: string, password: string): Promise<void> {
    await api.post(`/v1/auth/reset-password/${token}`, { password });
  }
};
