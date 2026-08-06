import React from 'react';
import Link from 'next/link';
import { defaultBranding } from '@/lib/branding';

interface BrandingHeaderProps {
  collapsed?: boolean;
  className?: string;
}

export function BrandingHeader({ collapsed = false, className = '' }: BrandingHeaderProps) {
  const { businessName, storeName, branchName, logoLetter } = defaultBranding;

  return (
    <Link
      href="/"
      className={`flex items-center gap-2 sm:gap-3 group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl p-1 min-w-0 max-w-full ${className}`}
      aria-label={`${businessName} - Home`}
    >
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-black text-lg sm:text-xl shadow-md shadow-emerald-900/20 shrink-0 group-hover:scale-105 transition-transform duration-200 border border-emerald-400/30">
        {logoLetter}
      </div>
      {!collapsed && (
        <div className="flex flex-col min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-extrabold text-slate-900 tracking-tight text-xs sm:text-base truncate leading-tight group-hover:text-emerald-700 transition-colors">
              {businessName}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-slate-500 text-xs truncate">
            <span className="truncate font-medium">{storeName}</span>
            <span className="text-slate-300">•</span>
            <span className="truncate text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/50">
              {branchName}
            </span>
          </div>
        </div>
      )}
    </Link>
  );
}
