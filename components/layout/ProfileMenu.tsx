'use client';

import React, { useState } from 'react';
import { defaultUserProfile } from '@/lib/branding';
import { ChevronDown, User, ShieldCheck, Store, LogOut, Settings as SettingsIcon } from 'lucide-react';
import Link from 'next/link';

export function ProfileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { name, role, branch, email } = defaultUserProfile;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1.5 hover:bg-slate-100 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 text-left"
        aria-label="User profile menu"
        aria-expanded={isOpen}
      >
        <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs ring-2 ring-emerald-500/30 shrink-0">
          {name.split(' ').map((n) => n[0]).join('')}
        </div>
        <div className="hidden lg:flex flex-col min-w-0 text-left">
          <span className="text-xs font-bold text-slate-900 truncate max-w-[120px]">
            {name}
          </span>
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1 rounded">
              {role}
            </span>
          </div>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="p-4 bg-slate-900 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                  {name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{name}</p>
                  <p className="text-xs text-slate-400 truncate">{email}</p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-semibold">{role} Role</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Store className="w-3.5 h-3.5" />
                  <span>{branch}</span>
                </div>
              </div>
            </div>

            <div className="p-2 space-y-0.5 text-xs font-medium text-slate-700">
              <Link
                href="/settings/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <User className="w-4 h-4 text-slate-500" />
                <span>My Business Profile</span>
              </Link>
              <Link
                href="/settings"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <SettingsIcon className="w-4 h-4 text-slate-500" />
                <span>Store Settings</span>
              </Link>
            </div>

            <div className="p-2 border-t border-slate-100 bg-slate-50">
              <button
                onClick={() => setIsOpen(false)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-rose-50 text-rose-600 font-semibold text-xs transition-colors"
              >
                <LogOut className="w-4 h-4 text-rose-500" />
                <span>Lock / Switch User</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
