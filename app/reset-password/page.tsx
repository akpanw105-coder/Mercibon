'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';
import { PasswordInput } from '@/components/auth/password-input';
import { PasswordStrength } from '@/components/auth/password-strength';
import { LoadingButton } from '@/components/auth/loading-button';
import { resetPasswordAction } from '@/lib/auth/actions';
import { getErrorMessage } from '@/lib/errors/app-error';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [isSessionReady, setIsSessionReady] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const supabase = createClient();

    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.replace('/forgot-password');
        return;
      }
      setIsSessionReady(true);
    });
  }, [router]);

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      setError('Please fill in both password fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify your entry.');
      return;
    }

    setError('');
    setIsLoading(true);

    const result = await resetPasswordAction(password);

    setIsLoading(false);

    if (result.error) {
      setError(getErrorMessage(result.error));
      return;
    }

    setIsSuccess(true);
  };

  return (
    <div className="min-h-screen bg-slate-100/80 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <AuthCard>
        <AuthHeader
          title="Set new password"
          subtitle="Create a new secure password for Mercibon Ventures RBMS"
        />

        {isSuccess ? (
          <div className="space-y-5 text-center py-2 animate-in fade-in duration-200">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto border border-emerald-200 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">Password Reset Complete!</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                Your password has been updated successfully. You can now log in with your new credentials.
              </p>
            </div>

            <div className="pt-2">
              <Link
                href="/login"
                className="w-full inline-flex items-center justify-center px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
              >
                Sign In With New Password
              </Link>
            </div>
          </div>
        ) : isSessionReady ? (
          <form onSubmit={handleResetSubmit} className="space-y-4" noValidate>
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-3">
              <PasswordInput
                id="reset-new-password"
                label="New Password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <PasswordStrength password={password} />

              <PasswordInput
                id="reset-confirm-password"
                label="Confirm New Password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <LoadingButton
              type="submit"
              isLoading={isLoading}
              loadingText="Updating password..."
              variant="primary"
              size="md"
              className="mt-2"
            >
              Update Password
            </LoadingButton>
          </form>
        ) : (
          <div className="py-6 text-center text-xs text-slate-500">
            Checking your recovery session...
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Login</span>
          </Link>
        </div>
      </AuthCard>
    </div>
  );
}
