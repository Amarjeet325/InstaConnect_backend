'use client';

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn(
        'flex items-center gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/80 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer',
        compact ? 'p-2' : 'w-full px-3.5 py-2 justify-between',
        className
      )}
    >
      <span className="flex items-center gap-2.5">
        {isDark ? (
          <Sun className="h-4 w-4 text-amber-400" />
        ) : (
          <Moon className="h-4 w-4 text-indigo-600" />
        )}
        {!compact && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
      </span>
      {!compact && (
        <span className="rounded-md bg-zinc-200/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          {isDark ? 'Dark' : 'White'}
        </span>
      )}
    </button>
  );
}
