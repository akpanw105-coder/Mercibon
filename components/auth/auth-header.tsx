import React from 'react';
import Link from 'next/link';
import { defaultBranding } from '@/lib/branding';

interface AuthHeaderProps {
  title: string;
  subtitle: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  const { businessName, logoLetter, systemTitle } = defaultBranding;

  return (
    <div className="flex flex-col items-center text-center space-y-3 mb-6">
      <Link
        href="/"
        className="group flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl p-1 transition-transform active:scale-95"
        aria-label={`${businessName} Home`}
      >
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-slate-900 text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-emerald-900/20 group-hover:scale-105 transition-transform border border-emerald-400/30">
          {logoLetter}
        </div>
      </Link>

      <div className="space-y-1">
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60 uppercase tracking-wider">
          {businessName}
        </span>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight pt-1">
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
