'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Trash2, Pencil, X, Send } from 'lucide-react';
import { toast } from 'sonner';
import { commentService } from '@/services/commentService';
import { useAuth } from '@/context/AuthContext';
import { formatRelativeTime, getErrorMessage, getUserId } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Spinner } from '@/components/ui/Spinner';

interface CommentDrawerProps {
  postId: string;
  onClose: () => void;
}

export function CommentDrawer({ postId, onClose }: CommentDrawerProps) {
  const { user } = useAuth();
  const myId = getUserId(user);
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['comments', postId],
    queryFn: () => commentService.getPostComments(postId, 1, 30)
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['comments', postId] });
    queryClient.invalidateQueries({ queryKey: ['feed'] });
    queryClient.invalidateQueries({ queryKey: ['user-posts'] });
  };

  const createMutation = useMutation({
    mutationFn: (value: string) => commentService.createComment(postId, value),
    onSuccess: () => {
      setText('');
      invalidateAll();
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, value }: { id: string; value: string }) =>
      commentService.updateComment(id, value),
    onSuccess: () => {
      setEditingId(null);
      invalidateAll();
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => commentService.deleteComment(id),
    onSuccess: () => {
      toast.success('Comment deleted');
      invalidateAll();
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });

  const likeMutation = useMutation({
    mutationFn: (id: string) => commentService.toggleLike(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comments', postId] }),
    onError: (err) => toast.error(getErrorMessage(err))
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    createMutation.mutate(trimmed);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
          <h3 className="text-base font-semibold">Comments</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
            aria-label="Close comments"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : data?.comments.length === 0 ? (
            <p className="text-center text-sm text-zinc-500 py-8">
              No comments yet. Start the conversation!
            </p>
          ) : (
            data?.comments.map((comment) => {
              const isOwner = comment.author?._id === myId;
              const isLiked = comment.likes?.includes(myId);

              return (
                <div key={comment._id} className="flex items-start gap-3">
                  <Link href={`/profile/${comment.author._id}`} onClick={onClose}>
                    <Avatar
                      src={comment.author.avatar}
                      username={comment.author.username}
                      size="sm"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/profile/${comment.author._id}`}
                        onClick={onClose}
                        className="text-sm font-semibold hover:underline"
                      >
                        @{comment.author.username}
                      </Link>
                      <span className="text-xs text-zinc-400">
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>

                    {editingId === comment._id ? (
                      <div className="mt-1.5 flex gap-2">
                        <input
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="flex-1 rounded-lg border border-zinc-300 bg-transparent px-2.5 py-1 text-sm dark:border-zinc-700"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateMutation.mutate({ id: comment._id, value: editText.trim() })
                          }
                          className="rounded-lg bg-zinc-900 px-3 py-1 text-xs font-medium text-white dark:bg-white dark:text-zinc-900 cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <p className="mt-0.5 text-sm text-zinc-700 dark:text-zinc-300 break-words">
                        {comment.text}
                      </p>
                    )}

                    <div className="mt-1.5 flex items-center gap-3 text-xs text-zinc-500">
                      <button
                        type="button"
                        onClick={() => likeMutation.mutate(comment._id)}
                        className="flex items-center gap-1 hover:text-rose-500 cursor-pointer"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`}
                        />
                        <span>{comment.likes?.length || 0}</span>
                      </button>

                      {isOwner && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(comment._id);
                              setEditText(comment.text);
                            }}
                            className="hover:text-zinc-900 dark:hover:text-zinc-200 cursor-pointer"
                            aria-label="Edit comment"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMutation.mutate(comment._id)}
                            className="hover:text-rose-600 cursor-pointer"
                            aria-label="Delete comment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-zinc-200 p-3.5 dark:border-zinc-800"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a comment..."
            maxLength={1000}
            className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900"
          />
          <button
            type="submit"
            disabled={!text.trim() || createMutation.isPending}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900 cursor-pointer"
            aria-label="Send comment"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
