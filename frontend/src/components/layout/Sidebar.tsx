'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Search, PlusSquare, User as UserIcon, Settings, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn, getUserId } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface SidebarProps {
  onOpenCreate: () => void;
}

export function Sidebar({ onOpenCreate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const myId = getUserId(user);

  const navItems = [
    { href: '/', label: 'Home Feed', icon: Home, active: pathname === '/' },
    { href: '/explore', label: 'Explore', icon: Search, active: pathname.startsWith('/explore') },
    {
      href: `/profile/${myId}`,
      label: 'Profile',
      icon: UserIcon,
      active: pathname.startsWith(`/profile/${myId}`)
    },
    { href: '/settings', label: 'Settings', icon: Settings, active: pathname.startsWith('/settings') }
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl px-4 py-6 justify-between">
        <div className="space-y-8">
          <Link href="/" className="flex items-center gap-2.5 px-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-fuchsia-600 via-rose-500 to-amber-400 text-white shadow-md shadow-rose-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight block leading-none">
                InstaConnect
              </span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-zinc-400">
                Social Studio
              </span>
            </div>
          </Link>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                    item.active
                      ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950 font-semibold'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                  )}
                >
                  <Icon className="h-4.5 w-4.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="pt-3">
              <button
                type="button"
                onClick={onOpenCreate}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 via-rose-500 to-amber-500 px-3.5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-500/20 transition hover:opacity-95 cursor-pointer"
              >
                <PlusSquare className="h-4.5 w-4.5" />
                <span>Create Post</span>
              </button>
            </div>
          </nav>
        </div>

        <div className="space-y-2 border-t border-zinc-200/80 dark:border-zinc-800/80 pt-4">
          <ThemeToggle />
          {user && (
            <Link
              href={`/profile/${myId}`}
              className="flex items-center gap-3 rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-2.5 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:bg-zinc-900 transition-colors"
            >
              <Avatar src={user.avatar} username={user.username} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">@{user.username}</p>
                {user.email && <p className="truncate text-xs text-zinc-500">{user.email}</p>}
              </div>
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex items-center justify-around border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-lg py-2 px-2">
        <Link href="/" className="p-2 text-zinc-700 dark:text-zinc-300" aria-label="Home">
          <Home className="h-6 w-6" />
        </Link>
        <Link href="/explore" className="p-2 text-zinc-700 dark:text-zinc-300" aria-label="Explore">
          <Search className="h-6 w-6" />
        </Link>
        <button
          type="button"
          onClick={onOpenCreate}
          className="rounded-xl bg-gradient-to-tr from-fuchsia-600 via-rose-500 to-amber-500 p-2 text-white shadow-sm cursor-pointer"
          aria-label="Create Post"
        >
          <PlusSquare className="h-5 w-5" />
        </button>
        <Link
          href={`/profile/${myId}`}
          className="p-2 text-zinc-700 dark:text-zinc-300"
          aria-label="Profile"
        >
          <UserIcon className="h-6 w-6" />
        </Link>
        <Link href="/settings" className="p-2 text-zinc-700 dark:text-zinc-300" aria-label="Settings">
          <Settings className="h-6 w-6" />
        </Link>
        <ThemeToggle compact />
      </nav>
    </>
  );
}
