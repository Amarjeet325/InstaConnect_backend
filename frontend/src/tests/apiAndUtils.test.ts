import { describe, it, expect, beforeEach } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import { api, getAccessToken, getCookieValue, setAccessToken } from '@/lib/api';
import { formatRelativeTime, getErrorMessage, isVideoUrl } from '@/lib/utils';

describe('API Client & Utilities', () => {
  beforeEach(() => {
    setAccessToken(null);
    document.cookie = 'csrfToken=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  });

  it('stores and retrieves in-memory access token', () => {
    expect(getAccessToken()).toBeNull();
    setAccessToken('jwt-test-token');
    expect(getAccessToken()).toBe('jwt-test-token');
  });

  it('extracts csrfToken cookie and attaches Authorization + X-CSRF-Token on POST', async () => {
    setAccessToken('my-access-token');
    document.cookie = 'csrfToken=csrf-secret-123; path=/';
    expect(getCookieValue('csrfToken')).toBe('csrf-secret-123');

    const handlers = (
      api.interceptors.request as unknown as {
        handlers: Array<{ fulfilled: (cfg: unknown) => unknown }>;
      }
    ).handlers;

    const config = {
      method: 'post',
      url: '/v1/post',
      headers: new AxiosHeaders()
    };

    const result = (await handlers[0].fulfilled(config)) as {
      headers: AxiosHeaders;
    };

    expect(result.headers.get('Authorization')).toBe('Bearer my-access-token');
    expect(result.headers.get('X-CSRF-Token')).toBe('csrf-secret-123');
  });

  it('formats relative time, detects video URLs, and extracts API error messages', () => {
    expect(isVideoUrl('https://res.cloudinary.com/demo/video/upload/clip.mp4')).toBe(true);
    expect(isVideoUrl('https://res.cloudinary.com/demo/image/upload/pic.jpg')).toBe(false);
    expect(formatRelativeTime(new Date().toISOString())).toMatch(/s ago/);

    const axiosErr = new AxiosError('Request failed');
    axiosErr.response = {
      data: { message: 'Validation failed', details: ['Caption is too long'] },
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      config: { headers: new AxiosHeaders() }
    };
    expect(getErrorMessage(axiosErr)).toBe('Caption is too long');
  });
});
