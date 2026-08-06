import React from 'react';
import Link from 'next/link';

interface AuthFooterProps {
  promptText: string;
  linkText: string;
  linkHref: string;
}

export function AuthFooter({ promptText, linkText, linkHref }: AuthFooterProps) {
  return (
    <div className="mt-6 pt-6 border-t border-slate-100 text-center space-y-3">
      <p className="text-xs text-slate-600">
        {promptText}{' '}
        <Link
          href={linkHref}
          className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded px-1"
        >
          {linkText}
        </Link>
      </p>

      <div className="flex items-center justify-center gap-3 text-[11px] text-slate-400">
        <span>© 2026 Mercibon Ventures</span>
        <span>•</span>
        <Link href="#" className="hover:text-slate-600">Privacy Policy</Link>
        <span>•</span>
        <Link href="#" className="hover:text-slate-600">Terms of Service</Link>
      </div>
    </div>
  );
}
