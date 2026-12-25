'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Flame, Clock, Compass } from 'lucide-react';
import { postService } from '@/services/postService';
import { PostCard } from '@/components/post/PostCard';

function FeedSkeleton() {
  return (
    <div className="space-y-5">
      {[1, 2].map((n) => (
        <div
          key={n}
          className="animate-pulse overflow-hidden rounded-2xl border border-zinc-200 bg-white p-4 space-y-4 dark:border-zinc-800 dark:bg-zinc-900/50"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-zinc-200 dark:bg-zinc-800" />
            <div className="space-y-2">
              <div className="h-3 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-2.5 w-16 rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>
          <div className="h-64 w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}

export default function FeedPage() {
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: ['feed', sort],
    queryFn: ({ pageParam }) =>
      postService.getFeed({
        cursor: pageParam,
        limit: 10,
        sort
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.meta?.hasMore ? lastPage.meta.nextCursor : undefined)
  });

  const posts = data?.pages.flatMap((p) => p.posts) ?? [];

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-20 -mx-4 px-4 py-3 bg-zinc-50/85 dark:bg-zinc-950/85 backdrop-blur-md flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/60">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Home Feed</h1>
          <p className="text-xs text-zinc-500">Updates from people you follow</p>
        </div>

        <div className="inline-flex rounded-xl border border-zinc-200 bg-white p-1 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => setSort('latest')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              sort === 'latest'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Latest
          </button>
          <button
            type="button"
            onClick={() => setSort('popular')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              sort === 'popular'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            Popular
          </button>
        </div>
      </div>

      {isLoading ? (
        <FeedSkeleton />
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center space-y-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-fuchsia-600/15 via-rose-500/15 to-amber-400/15 text-rose-500">
            <Compass className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Your feed is quiet</h2>
            <p className="mx-auto max-w-sm text-sm text-zinc-500">
              Create your first post using the sidebar or discover creators in Explore to populate
              your timeline.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-fuchsia-600 via-rose-500 to-amber-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-500/20 hover:opacity-95"
          >
            Explore Creators
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}

          {hasNextPage && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="rounded-xl border border-zinc-200 bg-white px-6 py-2.5 text-sm font-medium shadow-xs hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 cursor-pointer"
              >
                {isFetchingNextPage ? 'Loading more...' : 'Load more posts'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
