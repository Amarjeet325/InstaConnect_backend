'use client';

import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, X, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { uploadService } from '@/services/uploadService';
import { postService } from '@/services/postService';
import { getErrorMessage, isVideoUrl } from '@/lib/utils';
import { Spinner } from '@/components/ui/Spinner';

interface CreatePostModalProps {
  onClose: () => void;
}

export function CreatePostModal({ onClose }: CreatePostModalProps) {
  const queryClient = useQueryClient();
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaPublicId, setMediaPublicId] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const createMutation = useMutation({
    mutationFn: () =>
      postService.createPost({
        caption: caption.trim(),
        image: mediaUrl,
        mediaPublicId
      }),
    onSuccess: () => {
      toast.success('Post published!');
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
      onClose();
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const uploaded = await uploadService.uploadFile(file);
      setMediaUrl(uploaded.url);
      setMediaPublicId(uploaded.public_id);
      toast.success('Media uploaded');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Media upload failed'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveMedia = async () => {
    if (mediaPublicId) {
      const type = isVideoUrl(mediaUrl) ? 'video' : 'image';
      try {
        await uploadService.deleteFile(mediaPublicId, type);
      } catch {
        // Non-blocking cleanup
      }
    }
    setMediaUrl('');
    setMediaPublicId('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && !mediaUrl) {
      toast.error('Please add a caption or media');
      return;
    }
    createMutation.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
          <h3 className="text-base font-semibold">Create New Post</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {mediaUrl ? (
            <div className="relative overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
              {isVideoUrl(mediaUrl) ? (
                <video src={mediaUrl} controls className="max-h-72 w-full object-contain" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mediaUrl} alt="Upload preview" className="max-h-72 w-full object-cover" />
              )}
              <button
                type="button"
                onClick={handleRemoveMedia}
                className="absolute top-2.5 right-2.5 rounded-full bg-black/70 p-2 text-white hover:bg-black cursor-pointer"
                aria-label="Remove media"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 py-10 text-sm text-zinc-500 hover:border-zinc-400 dark:border-zinc-700 cursor-pointer">
              {isUploading ? (
                <>
                  <Spinner />
                  <span>Uploading to Cloudinary...</span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-8 w-8 text-zinc-400" />
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Click to upload an image or video
                  </span>
                  <span className="text-xs">JPEG, PNG, WEBP, GIF, MP4, WEBM (max 10MB)</span>
                </>
              )}
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                disabled={isUploading}
                className="hidden"
              />
            </label>
          )}

          <textarea
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption..."
            maxLength={2200}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading || createMutation.isPending}
              className="rounded-xl bg-zinc-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900 cursor-pointer"
            >
              {createMutation.isPending ? 'Publishing...' : 'Share Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
