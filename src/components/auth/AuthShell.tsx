import React from 'react';
import { Sparkles, ShieldCheck, Zap, Cloud } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-zinc-50 dark:bg-zinc-950">
      {/* Left Enterprise Showcase Panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-zinc-950 p-12 text-white">
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-fuchsia-600/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-amber-500/20 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-fuchsia-600 via-rose-500 to-amber-400 shadow-lg shadow-rose-500/25">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">InstaConnect</span>
          <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-zinc-200">
            Enterprise
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h2 className="text-4xl font-bold tracking-tight leading-tight">
            Share moments at scale with{' '}
            <span className="bg-gradient-to-r from-fuchsia-400 via-rose-400 to-amber-300 bg-clip-text text-transparent">
              zero friction.
            </span>
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400">
            Built on a hardened Express 5 + MongoDB + Redis architecture with dual-token rotation,
            CSRF protection, and global Cloudinary media delivery.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
              <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
              <div>
                <p className="text-sm font-medium text-white">Enterprise Auth & CSRF</p>
                <p className="text-xs text-zinc-400">
                  HttpOnly refresh rotation with automatic reuse detection
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
              <Zap className="h-5 w-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-sm font-medium text-white">Cursor-Paginated Feed</p>
                <p className="text-xs text-zinc-400">
                  Redis-cached personalized timelines & atomic engagement
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
              <Cloud className="h-5 w-5 text-sky-400 shrink-0" />
              <div>
                <p className="text-sm font-medium text-white">Cloudinary HD Media</p>
                <p className="text-xs text-zinc-400">
                  Instant image & video uploads with strict MIME validation
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-zinc-500">
          © {new Date().getFullYear()} InstaConnect Platform. Production-ready social API & UI.
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="relative flex items-center justify-center px-6 py-12">
        <div className="absolute top-5 right-5">
          <ThemeToggle compact />
        </div>
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-zinc-200/80 bg-white p-8 shadow-xl shadow-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-fuchsia-600 via-rose-500 to-amber-400 text-white shadow-md shadow-rose-500/20 lg:hidden">
              <Sparkles className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
