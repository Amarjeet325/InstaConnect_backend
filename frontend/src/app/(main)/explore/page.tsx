'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { userService } from '@/services/userService';
import { Avatar } from '@/components/ui/Avatar';
import { Spinner } from '@/components/ui/Spinner';
import { getUserId } from '@/lib/utils';

export default function ExplorePage() {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isLoading } = useQuery({
    queryKey: ['user-search', debounced],
    queryFn: () => userService.searchUsers(debounced, 1, 20),
    enabled: debounced.length > 0
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Explore People</h1>
        <p className="text-sm text-zinc-500">Search users by username to view profiles and follow</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by username..."
          className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950"
        />
      </div>

      {!debounced ? (
        <p className="text-center text-sm text-zinc-500 py-10">
          Start typing a username above to find people on InstaConnect.
        </p>
      ) : isLoading ? (
        <div className="flex justify-center py-10">
          <Spinner />
        </div>
      ) : data?.users.length === 0 ? (
        <p className="text-center text-sm text-zinc-500 py-10">
          No users found matching &ldquo;{debounced}&rdquo;.
        </p>
      ) : (
        <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
          {data?.users.map((person) => {
            const id = getUserId(person);
            return (
              <Link
                key={id}
                href={`/profile/${id}`}
                className="flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={person.avatar} username={person.username} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">@{person.username}</p>
                    {person.bio && <p className="truncate text-xs text-zinc-500">{person.bio}</p>}
                  </div>
                </div>
                <span className="text-xs font-medium text-zinc-500">View profile</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
