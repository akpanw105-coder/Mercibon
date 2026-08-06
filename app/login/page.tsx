'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';
import { AuthFooter } from '@/components/auth/auth-footer';
import { AuthFormField } from '@/components/auth/auth-form-field';
import { PasswordInput } from '@/components/auth/password-input';
import { LoadingButton } from '@/components/auth/loading-button';
import { loginAction } from '@/lib/auth/actions';
import { POST_AUTH_REDIRECT, LOGIN_NEXT_PARAM } from '@/lib/auth/constants';
import { getErrorMessage } from '@/lib/errors/app-error';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [statusState, setStatusState] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      setStatusState('error');
      setErrorMessage('Please enter your business email address.');
      return;
    }

    if (!password) {
      setStatusState('error');
      setErrorMessage('Please enter your account password.');
      return;
    }

    setIsLoading(true);
    setStatusState('idle');

    const result = await loginAction(email, password);

    if (result.error) {
      setIsLoading(false);
      setStatusState('error');
      setErrorMessage(getErrorMessage(result.error));
      return;
    }

    setStatusState('success');

    const requestedDestination = searchParams.get(LOGIN_NEXT_PARAM);
    const redirectTo =
      requestedDestination && requestedDestination.startsWith('/')
        ? requestedDestination
        : POST_AUTH_REDIRECT;

    window.setTimeout(() => {
      router.push(redirectTo);
    }, 1200);
  };

  return (
    <AuthCard>
      <AuthHeader
        title="Sign in to your account"
        subtitle="Access Mercibon Ventures Retail & Wholesale Management System"
      />

      {/* Status Feedback Banners */}
      {statusState === 'success' && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Authentication successful! Redirecting to Dashboard...</span>
        </div>
      )}

      {statusState === 'error' && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-150">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage || 'Authentication failed.'}</span>
        </div>
      )}

      <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
        <AuthFormField
          id="login-email"
          type="email"
          label="Business Email Address"
          placeholder="e.g. admin@mercibonventures.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          icon={<Mail className="w-4 h-4" />}
          autoComplete="email"
        />

        <div className="space-y-1">
          <PasswordInput
            id="login-password"
            label="Password"
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-slate-900 select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <span className="font-medium">Remember me on this device</span>
            </label>

            <Link
              href="/forgot-password"
              className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded px-1"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <LoadingButton
          type="submit"
          isLoading={isLoading}
          loadingText="Signing in..."
          variant="primary"
          size="md"
          className="mt-2"
        >
          Sign In to Dashboard
        </LoadingButton>
      </form>

      <AuthFooter
        promptText="Don't have a staff account yet?"
        linkText="Register New Staff Account"
        linkHref="/register"
      />
    </AuthCard>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-100/80 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
