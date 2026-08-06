'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';
import { AuthFormField } from '@/components/auth/auth-form-field';
import { LoadingButton } from '@/components/auth/loading-button';
import { forgotPasswordAction } from '@/lib/auth/actions';
import { getErrorMessage } from '@/lib/errors/app-error';
import { Mail, ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      setError('Please enter your business email address.');
      return;
    }

    setError('');
    setIsLoading(true);

    const redirectTo = `${window.location.origin}/reset-password`;
    const result = await forgotPasswordAction(email, redirectTo);

    setIsLoading(false);

    if (result.error) {
      setError(getErrorMessage(result.error));
      return;
    }

    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-100/80 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <AuthCard>
        <AuthHeader
          title="Reset your password"
          subtitle="Enter your email to receive password recovery instructions"
        />

        {isSubmitted ? (
          <div className="space-y-5 text-center py-2 animate-in fade-in duration-200">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto border border-emerald-200 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">Recovery Email Sent</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                We sent password reset instructions to{' '}
                <span className="font-semibold text-slate-800">{email}</span>. Please check your inbox or spam folder.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-[11px] text-slate-500 flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Reset links remain valid for 1 hour.</span>
            </div>

            <div className="pt-2">
              <Link
                href="/login"
                className="w-full inline-flex items-center justify-center px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                Back to Login
              </Link>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                Didn&apos;t receive email? Try another address
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <AuthFormField
              id="forgot-email"
              type="email"
              label="Registered Business Email"
              placeholder="admin@mercibonventures.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              error={error}
              icon={<Mail className="w-4 h-4" />}
            />

            <LoadingButton
              type="submit"
              isLoading={isLoading}
              loadingText="Sending link..."
              variant="primary"
              size="md"
            >
              Send Password Reset Link
            </LoadingButton>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </Link>
        </div>
      </AuthCard>
    </div>
  );
}
