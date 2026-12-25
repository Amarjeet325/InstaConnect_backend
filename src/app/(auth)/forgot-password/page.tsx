'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/lib/utils';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await authService.forgotPassword(email.trim());
      toast.success('If an account exists, a password reset token was generated.');
      if (data?.resetToken) {
        setDevToken(data.resetToken);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-bold">Forgot Password</h1>
          <p className="text-sm text-zinc-500">Enter your email to generate a reset token</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-zinc-900 py-2.5 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900 cursor-pointer"
          >
            {submitting ? 'Generating...' : 'Send Reset Token'}
          </button>
        </form>

        {devToken && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="font-semibold">Development Reset Link:</p>
            <Link href={`/reset-password/${devToken}`} className="underline break-all">
              /reset-password/{devToken}
            </Link>
          </div>
        )}

        <p className="text-center text-sm text-zinc-500">
          <Link href="/login" className="font-semibold text-zinc-900 hover:underline dark:text-white">
            Back to Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
