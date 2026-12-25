import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PostCard } from '@/components/post/PostCard';
import { Post } from '@/types/api';

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'user-1', username: 'alice', bio: '', avatar: '' },
    isLoading: false,
    isAuthenticated: true
  })
}));

vi.mock('@/services/postService', () => ({
  postService: {
    toggleLike: vi.fn().mockResolvedValue({ liked: true, likesCount: 1 }),
    updatePost: vi.fn(),
    deletePost: vi.fn()
  }
}));

const samplePost: Post = {
  _id: 'post-1',
  author: { _id: 'user-1', username: 'alice', avatar: '' },
  caption: 'Sunset over the ocean',
  image: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
  likes: [],
  likesCount: 0,
  comments: [],
  commentsCount: 2,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

describe('PostCard', () => {
  it('renders author, caption, image, owner actions, and toggles like optimistically', () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <PostCard post={samplePost} />
      </QueryClientProvider>
    );

    expect(screen.getAllByText('@alice').length).toBeGreaterThan(0);
    expect(screen.getByText('Sunset over the ocean')).toBeInTheDocument();
    expect(screen.getByLabelText('Edit post')).toBeInTheDocument();
    expect(screen.getByLabelText('Delete post')).toBeInTheDocument();

    const likeButton = screen.getByLabelText('Like post');
    fireEvent.click(likeButton);
    expect(screen.getByLabelText('Unlike post')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });
});
