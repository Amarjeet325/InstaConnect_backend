import React from 'react';
import { cn } from '@/lib/utils';

interface AvatarProps {
  src?: string;
  username: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-24 w-24 text-2xl'
};

export function Avatar({ src, username, size = 'md', className }: AvatarProps) {
  const initial = (username?.[0] || 'U').toUpperCase();

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={username}
        className={cn(
          'rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-800 shrink-0',
          SIZE_CLASSES[size],
          className
        )}
      />
    );
  }

  return (
    <div
      aria-label={username}
      className={cn(
        'flex items-center justify-center rounded-full bg-gradient-to-tr from-fuchsia-600 via-rose-500 to-amber-400 font-semibold text-white shrink-0',
        SIZE_CLASSES[size],
        className
      )}
    >
      {initial}
    </div>
  );
}
