'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Sidebar } from '@/components/layout/Sidebar';
import { CreatePostModal } from '@/components/post/CreatePostModal';
import { useAuth } from '@/context/AuthContext';
import { Avatar } from '@/components/ui/Avatar';
import { getUserId } from '@/lib/utils';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [createOpen, setCreateOpen] = useState(false);
  const { user } = useAuth();
  const myId = getUserId(user);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <Sidebar onOpenCreate={() => setCreateOpen(true)} />

        <div className="md:pl-64 pb-20 md:pb-12">
          <div className="mx-auto flex max-w-5xl justify-center gap-8 px-4 py-6 lg:px-8">
            <main className="w-full max-w-2xl min-w-0">{children}</main>

            {/* Right Enterprise Discovery Rail */}
            <aside className="hidden xl:block w-72 shrink-0 space-y-5">
              {user && (
                <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/50">
                  <div className="flex items-center gap-3">
                    <Avatar src={user.avatar} username={user.username} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">@{user.username}</p>
                      <p className="truncate text-xs text-zinc-500">
                        {user.bio || 'No bio added yet'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Link
                      href={`/profile/${myId}`}
                      className="rounded-xl border border-zinc-200 py-1.5 text-center text-xs font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                    >
                      View Profile
                    </Link>
                    <Link
                      href="/settings"
                      className="rounded-xl border border-zinc-200 py-1.5 text-center text-xs font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                    >
                      Settings
                    </Link>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs space-y-3 dark:border-zinc-800 dark:bg-zinc-900/50">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Compass className="h-4 w-4 text-rose-500" />
                  <span>Discover Creators</span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-500">
                  Search for photographers, developers, and friends to personalize your cursor-based
                  feed.
                </p>
                <Link
                  href="/explore"
                  className="block w-full rounded-xl bg-zinc-900 py-2 text-center text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  Open Explore
                </Link>
              </div>

              <div className="rounded-2xl border border-zinc-200/80 bg-gradient-to-br from-zinc-900 to-zinc-950 p-5 text-white space-y-2.5 dark:border-zinc-800">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Security Active</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Protected by short-lived JWTs, HttpOnly refresh rotation, and CSRF tokens.
                </p>
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 pt-1">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  <span>InstaConnect v2.0</span>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {createOpen && <CreatePostModal onClose={() => setCreateOpen(false)} />}
      </div>
    </AuthGuard>
  );
}
