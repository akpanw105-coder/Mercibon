'use client';

import React from 'react';
import { Menu } from 'lucide-react';
import { BrandingHeader } from './BrandingHeader';
import { Breadcrumbs } from './Breadcrumbs';
import { SearchInput } from './SearchInput';
import { NotificationButton } from './NotificationButton';
import { ThemeToggle } from './ThemeToggle';
import { ProfileMenu } from './ProfileMenu';

interface HeaderProps {
  onMobileMenuOpen?: () => void;
  pageTitle?: string;
}

export function Header({ onMobileMenuOpen, pageTitle }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full max-w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-6 transition-all">
      <div className="flex items-center justify-between gap-2 sm:gap-4 h-16 min-w-0 max-w-full">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink">
          <button
            onClick={onMobileMenuOpen}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 shrink-0"
            aria-label="Open mobile navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="lg:hidden shrink min-w-0 overflow-hidden">
            <BrandingHeader />
          </div>

          <div className="hidden lg:flex flex-col min-w-0">
            <Breadcrumbs />
            {pageTitle && (
              <h1 className="text-sm font-bold text-slate-900 truncate tracking-tight">
                {pageTitle}
              </h1>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <SearchInput />

          <div className="h-5 w-[1px] bg-slate-200 hidden sm:block" />

          <ThemeToggle />
          <NotificationButton />

          <div className="h-5 w-[1px] bg-slate-200 hidden sm:block" />

          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}
