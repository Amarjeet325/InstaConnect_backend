'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart, MessageCircle, Trash2, Pencil, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { Post } from '@/types/api';
import { postService } from '@/services/postService';
import { useAuth } from '@/context/AuthContext';
import { formatRelativeTime, getErrorMessage, getUserId, isVideoUrl } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { CommentDrawer } from './CommentDrawer';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const { user } = useAuth();
  const myId = getUserId(user);
  const queryClient = useQueryClient();

  const [showComments, setShowComments] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editCaption, setEditCaption] = useState(post.caption);
  const [likedState, setLikedState] = useState({
    liked: post.likes?.includes(myId) ?? false,
    count: post.likesCount ?? post.likes?.length ?? 0
  });

  const isOwner = post.author?._id === myId;

  const likeMutation = useMutation({
    mutationFn: () => postService.toggleLike(post._id),
    onMutate: () => {
      setLikedState((prev) => ({
        liked: !prev.liked,
        count: prev.liked ? Math.max(0, prev.count - 1) : prev.count + 1
      }));
    },
    onSuccess: (res) => {
      setLikedState({ liked: res.liked, count: res.likesCount });
    },
    onError: (err) => {
      setLikedState({
        liked: post.likes?.includes(myId) ?? false,
        count: post.likesCount ?? post.likes?.length ?? 0
      });
      toast.error(getErrorMessage(err));
    }
  });

  const updateMutation = useMutation({
    mutationFn: (caption: string) => postService.updatePost(post._id, { caption }),
    onSuccess: () => {
      setIsEditing(false);
      toast.success('Post updated');
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });

  const deleteMutation = useMutation({
    mutationFn: () => postService.deletePost(post._id),
    onSuccess: () => {
      toast.success('Post deleted');
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });

  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between px-4 py-3">
        <Link href={`/profile/${post.author._id}`} className="flex items-center gap-3">
          <Avatar src={post.author.avatar} username={post.author.username} size="md" />
          <div>
            <p className="text-sm font-semibold hover:underline">@{post.author.username}</p>
            <p className="text-xs text-zinc-500">{formatRelativeTime(post.createdAt)}</p>
          </div>
        </Link>

        {isOwner && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setEditCaption(post.caption);
                setIsEditing((v) => !v);
              }}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
              aria-label="Edit post"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 cursor-pointer"
              aria-label="Delete post"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {post.image && (
        <div className="bg-zinc-100 dark:bg-zinc-900">
          {isVideoUrl(post.image) ? (
            <video src={post.image} controls className="max-h-[520px] w-full object-contain" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.image}
              alt={post.caption || 'Post media'}
              className="max-h-[520px] w-full object-cover"
            />
          )}
        </div>
      )}

      <div className="p-4 space-y-2.5">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => likeMutation.mutate()}
            className="flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-rose-500 cursor-pointer"
            aria-label={likedState.liked ? 'Unlike post' : 'Like post'}
          >
            <Heart
              className={`h-5 w-5 ${likedState.liked ? 'fill-rose-500 text-rose-500' : ''}`}
            />
            <span>{likedState.count}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments(true)}
            className="flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
            aria-label="Open comments"
          >
            <MessageCircle className="h-5 w-5" />
            <span>{post.commentsCount ?? post.comments?.length ?? 0}</span>
          </button>
        </div>

        {isEditing ? (
          <div className="flex items-center gap-2 pt-1">
            <input
              value={editCaption}
              onChange={(e) => setEditCaption(e.target.value)}
              maxLength={2200}
              className="flex-1 rounded-xl border border-zinc-300 bg-transparent px-3 py-1.5 text-sm dark:border-zinc-700"
            />
            <button
              type="button"
              onClick={() => updateMutation.mutate(editCaption)}
              disabled={updateMutation.isPending}
              className="rounded-lg bg-zinc-900 p-2 text-white dark:bg-white dark:text-zinc-900 cursor-pointer"
              aria-label="Save post"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-lg border border-zinc-300 p-2 dark:border-zinc-700 cursor-pointer"
              aria-label="Cancel edit"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          post.caption && (
            <p className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
              <Link
                href={`/profile/${post.author._id}`}
                className="mr-1.5 font-semibold hover:underline"
              >
                @{post.author.username}
              </Link>
              {post.caption}
            </p>
          )
        )}
      </div>

      {showComments && <CommentDrawer postId={post._id} onClose={() => setShowComments(false)} />}
    </article>
  );
}
