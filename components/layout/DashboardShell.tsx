'use client';

import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { defaultBranding } from '@/lib/branding';

interface DashboardShellProps {
  children: React.ReactNode;
  pageTitle?: string;
}

export function DashboardShell({ children, pageTitle }: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100/60 font-sans text-slate-900 antialiased flex flex-col selection:bg-emerald-500 selection:text-white overflow-x-hidden max-w-full w-full">
      {/* Sidebar Navigation */}
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main Layout Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 min-w-0 max-w-full w-full ${
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Top Header */}
        <Header
          onMobileMenuOpen={() => setMobileOpen(true)}
          pageTitle={pageTitle}
        />

        {/* Dynamic Page Content */}
        <main className="flex-1 p-3 sm:p-6 md:p-8 bg-slate-50/70 min-w-0 max-w-full w-full overflow-x-hidden">
          {children}
        </main>

        {/* Global Footer & Offline Status */}
        <footer className="border-t border-slate-200/80 bg-white py-4 px-6 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">{defaultBranding.businessName}</span>
            <span>•</span>
            <span>{defaultBranding.systemTitle}</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              IndexedDB Offline Ready
            </span>
            <span>•</span>
            <span>Currency: {defaultBranding.currency}</span>
            <span>•</span>
            <span>© 2026 Mercibon Ventures</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
