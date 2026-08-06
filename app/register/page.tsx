'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';
import { AuthFooter } from '@/components/auth/auth-footer';
import { AuthFormField } from '@/components/auth/auth-form-field';
import { PasswordInput } from '@/components/auth/password-input';
import { PasswordStrength } from '@/components/auth/password-strength';
import { LoadingButton } from '@/components/auth/loading-button';
import { registerAction } from '@/lib/auth/actions';
import { getErrorMessage } from '@/lib/errors/app-error';
import { User, Mail, Phone, Building2, CheckCircle2, AlertCircle, ShieldAlert, MapPin, BadgeCheck, MailCheck } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('Mercibon Ventures');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showRequestNotice, setShowRequestNotice] = useState(false);

  // Validation / state
  const [isLoading, setIsLoading] = useState(false);
  const [statusState, setStatusState] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName || !email || !password || !confirmPassword) {
      setStatusState('error');
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      setStatusState('error');
      setErrorMessage('Passwords do not match. Please check and try again.');
      return;
    }

    if (!agreeTerms) {
      setStatusState('error');
      setErrorMessage('You must agree to the Terms & Conditions to proceed.');
      return;
    }

    setIsLoading(true);
    setStatusState('idle');

    const result = await registerAction({ fullName, email, phone, businessName, password });

    if (result.error) {
      setIsLoading(false);
      setStatusState('error');
      setErrorMessage(getErrorMessage(result.error));
      return;
    }

    setIsLoading(false);

    if (result.data.needsEmailConfirmation) {
      setNeedsEmailConfirmation(true);
      setStatusState('success');
      return;
    }

    setStatusState('success');
    setTimeout(() => {
      router.push('/login');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-100/80 flex flex-col justify-center items-center p-3 sm:p-6 font-sans">
      <AuthCard className="max-w-lg">
        <AuthHeader
          title="Staff Account Registration"
          subtitle="Authorized Portal for Mercibon Ventures Staff"
        />

        {/* Business Authorization & Location Badge */}
        <div className="mb-4 p-3 bg-slate-50 border border-slate-200/90 rounded-2xl text-xs space-y-2">
          <div className="flex items-center justify-between text-slate-800 font-bold">
            <span className="flex items-center gap-1.5 text-emerald-800">
              <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              Mercibon Ventures RBMS
            </span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold">
              Authorized Personnel Only
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span>Etim Edem Park, Calabar, Cross River State</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed border-t border-slate-200/60 pt-1.5">
            Account registration is restricted to authorized staff and business partners approved by{' '}
            <strong className="text-slate-900 font-bold">Mercy Edet John</strong> (Business Owner).
          </p>
        </div>

        {/* Request Business Account Action Notice */}
        {!showRequestNotice ? (
          <div className="mb-4 p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs flex items-center justify-between gap-2 text-amber-900">
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Not yet an authorized staff member?</span>
                <p className="text-[11px] text-amber-800/90">Request access approval directly from management.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRequestNotice(true)}
              className="shrink-0 px-2.5 py-1 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-[11px] font-bold shadow-sm transition-colors"
            >
              Request Access
            </button>
          </div>
        ) : (
          <div className="mb-4 p-3.5 bg-emerald-950 text-emerald-50 rounded-2xl text-xs space-y-2 animate-in fade-in duration-150">
            <div className="flex items-center justify-between font-bold text-emerald-300">
              <span>Request Staff Authorization</span>
              <button
                type="button"
                onClick={() => setShowRequestNotice(false)}
                className="text-xs text-emerald-400 hover:text-white"
              >
                ✕ Close
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-emerald-200">
              To request a new staff account or business access key, please visit our main depot at{' '}
              <strong className="text-white">Etim Edem Park, Calabar</strong> or contact{' '}
              <strong className="text-white">Mercy Edet John</strong> directly for system invitation code.
            </p>
          </div>
        )}

        {/* Mock Status Banners */}
        {statusState === 'success' && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-150">
            {needsEmailConfirmation ? (
              <>
                <MailCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Verification email sent! Please confirm your address before signing in.</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Account registration successful! Redirecting to login...</span>
              </>
            )}
          </div>
        )}

        {statusState === 'error' && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-150">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage || 'Registration failed.'}</span>
          </div>
        )}

        <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AuthFormField
              id="reg-fullname"
              type="text"
              label="Full Name"
              placeholder="e.g. Amaka Okonkwo"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              icon={<User className="w-4 h-4" />}
            />

            <AuthFormField
              id="reg-email"
              type="email"
              label="Email Address"
              placeholder="name@mercibon.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              icon={<Mail className="w-4 h-4" />}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AuthFormField
              id="reg-phone"
              type="tel"
              label="Phone Number"
              placeholder="0803 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              icon={<Phone className="w-4 h-4" />}
            />

            <AuthFormField
              id="reg-business"
              type="text"
              label="Business Name"
              placeholder="Mercibon Ventures"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
              icon={<Building2 className="w-4 h-4" />}
            />
          </div>

          <div className="space-y-3">
            <PasswordInput
              id="reg-password"
              label="Password"
              placeholder="Create strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <PasswordStrength password={password} />

            <PasswordInput
              id="reg-confirm-password"
              label="Confirm Password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="pt-1">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 select-none">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4 shrink-0"
              />
              <span className="leading-relaxed">
                I agree to the{' '}
                <Link href="#" className="font-bold text-emerald-700 hover:underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="#" className="font-bold text-emerald-700 hover:underline">
                  Privacy Policy
                </Link>{' '}
                for Mercibon Ventures RBMS.
              </span>
            </label>
          </div>

          <LoadingButton
            type="submit"
            isLoading={isLoading}
            loadingText="Creating account..."
            variant="primary"
            size="md"
            className="mt-3"
          >
            Create Staff Account
          </LoadingButton>
        </form>

        <AuthFooter
          promptText="Already have an account?"
          linkText="Sign In"
          linkHref="/login"
        />
      </AuthCard>
    </div>
  );
}
