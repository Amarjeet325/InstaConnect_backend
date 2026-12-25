'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { userService } from '@/services/userService';
import { postService } from '@/services/postService';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage, getUserId } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Spinner } from '@/components/ui/Spinner';
import { PostCard } from '@/components/post/PostCard';
import { FollowListModal } from '@/components/profile/FollowListModal';

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const profileId = params.id;
  const { user: currentUser } = useAuth();
  const myId = getUserId(currentUser);
  const isMe = myId === profileId;
  const queryClient = useQueryClient();

  const [followModal, setFollowModal] = useState<'followers' | 'following' | null>(null);
  const [isFollowingLocal, setIsFollowingLocal] = useState<boolean | null>(null);

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile', profileId],
    queryFn: () => userService.getProfile(profileId)
  });

  const { data: myFollowingData } = useQuery({
    queryKey: ['following', myId],
    queryFn: () => userService.getFollowing(myId, 1, 50),
    enabled: Boolean(myId && !isMe)
  });

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ['user-posts', profileId],
    queryFn: () => postService.getUserPosts(profileId, 1, 20)
  });

  const derivedFollowing =
    isFollowingLocal !== null
      ? isFollowingLocal
      : myFollowingData?.users.some((u) => getUserId(u) === profileId) ?? false;

  const followMutation = useMutation({
    mutationFn: () => (derivedFollowing ? userService.unfollow(profileId) : userService.follow(profileId)),
    onSuccess: () => {
      setIsFollowingLocal(!derivedFollowing);
      queryClient.invalidateQueries({ queryKey: ['profile', profileId] });
      queryClient.invalidateQueries({ queryKey: ['following', myId] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      toast.success(derivedFollowing ? 'Unfollowed user' : 'Now following user');
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });

  if (profileLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }

  if (!profile) {
    return <p className="text-center text-sm text-zinc-500 py-16">User not found.</p>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <Avatar src={profile.avatar} username={profile.username} size="xl" />

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-xl font-bold">@{profile.username}</h1>
              {isMe ? (
                <Link
                  href="/settings"
                  className="rounded-xl border border-zinc-200 px-4 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900"
                >
                  Edit Profile
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => followMutation.mutate()}
                  disabled={followMutation.isPending}
                  className={`rounded-xl px-5 py-1.5 text-sm font-semibold transition cursor-pointer ${
                    derivedFollowing
                      ? 'border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white'
                      : 'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900'
                  }`}
                >
                  {derivedFollowing ? 'Following' : 'Follow'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-6 text-sm">
              <span>
                <strong>{profile.stats.postsCount}</strong> posts
              </span>
              <button
                type="button"
                onClick={() => setFollowModal('followers')}
                className="hover:underline cursor-pointer"
              >
                <strong>{profile.stats.followersCount}</strong> followers
              </button>
              <button
                type="button"
                onClick={() => setFollowModal('following')}
                className="hover:underline cursor-pointer"
              >
                <strong>{profile.stats.followingCount}</strong> following
              </button>
            </div>

            {profile.bio && (
              <p className="text-sm text-zinc-600 dark:text-zinc-300">{profile.bio}</p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-semibold">Posts</h2>
        {postsLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : postsData?.posts.length === 0 ? (
          <p className="text-center text-sm text-zinc-500 py-8">No posts yet.</p>
        ) : (
          <div className="space-y-5">
            {postsData?.posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        )}
      </section>

      {followModal && (
        <FollowListModal
          userId={profileId}
          type={followModal}
          onClose={() => setFollowModal(null)}
        />
      )}
    </div>
  );
}
