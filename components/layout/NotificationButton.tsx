'use client';

import React, { useState } from 'react';
import { Bell, AlertTriangle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const sampleNotifications = [
  {
    id: '1',
    title: 'Low Stock Alert: Foreign Eggs',
    time: '10m ago',
    desc: 'Only 4 crates remaining in Lagos Island Branch.',
    type: 'warning',
  },
  {
    id: '2',
    title: 'Credit Repayment Received',
    time: '45m ago',
    desc: 'Chief Amadi deposited ₦45,000 against Garri credit.',
    type: 'info',
  },
  {
    id: '3',
    title: 'Offline Sync Complete',
    time: '2h ago',
    desc: '14 offline receipt transactions pushed to server.',
    type: 'success',
  },
];

export function NotificationButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        aria-label="View notifications (3 unread)"
        aria-expanded={isOpen}
      >
        <Bell className="w-5 h-5" />
        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-emerald-600" />
                <h4 className="font-bold text-slate-900 text-sm">Notifications</h4>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                3 New
              </span>
            </div>

            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {sampleNotifications.map((n) => (
                <div key={n.id} className="p-3.5 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-2.5">
                    <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 shrink-0 mt-0.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900 truncate">{n.title}</p>
                        <span className="text-[10px] text-slate-400 shrink-0">{n.time}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
              <Link
                href="/notifications"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
              >
                <span>View all notifications</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
