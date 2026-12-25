'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { userService } from '@/services/userService';
import { Avatar } from '@/components/ui/Avatar';
import { Spinner } from '@/components/ui/Spinner';
import { getUserId } from '@/lib/utils';

interface FollowListModalProps {
  userId: string;
  type: 'followers' | 'following';
  onClose: () => void;
}

export function FollowListModal({ userId, type, onClose }: FollowListModalProps) {
  const { data, isLoading } = useQuery({
    queryKey: [type, userId],
    queryFn: () =>
      type === 'followers'
        ? userService.getFollowers(userId, 1, 50)
        : userService.getFollowing(userId, 1, 50)
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[75vh] w-full max-w-md flex-col rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
          <h3 className="text-base font-semibold capitalize">{type}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : data?.users.length === 0 ? (
            <p className="text-center text-sm text-zinc-500 py-8">No {type} yet.</p>
          ) : (
            data?.users.map((person) => {
              const id = getUserId(person);
              return (
                <Link
                  key={id}
                  href={`/profile/${id}`}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                >
                  <Avatar src={person.avatar} username={person.username} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">@{person.username}</p>
                    {person.bio && <p className="truncate text-xs text-zinc-500">{person.bio}</p>}
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
