'use client';

import React from 'react';
import { NotificationSettingItem } from '@/lib/mock-settings-data';
import { Bell, Mail, MessageSquare, ShieldCheck } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

interface NotificationCardProps {
  item: NotificationSettingItem;
  onToggle: (id: string, channel: 'inApp' | 'email' | 'sms', val: boolean) => void;
}

export function NotificationCard({ item, onToggle }: NotificationCardProps) {
  return (
    <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
            {item.category}
          </span>
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">
            {item.title}
          </h4>
          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold">
        {/* In-App Toggle */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <Bell className="w-3.5 h-3.5 text-emerald-600" /> In-App
          </span>
          <Switch
            checked={item.inApp}
            onCheckedChange={(v) => onToggle(item.id, 'inApp', v)}
            className="data-[state=checked]:bg-emerald-600"
          />
        </div>

        {/* Email Toggle */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <Mail className="w-3.5 h-3.5 text-blue-600" /> Email
          </span>
          <Switch
            checked={item.email}
            onCheckedChange={(v) => onToggle(item.id, 'email', v)}
            className="data-[state=checked]:bg-emerald-600"
          />
        </div>

        {/* SMS Toggle */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <MessageSquare className="w-3.5 h-3.5 text-purple-600" /> SMS
          </span>
          <Switch
            checked={item.sms}
            onCheckedChange={(v) => onToggle(item.id, 'sms', v)}
            className="data-[state=checked]:bg-emerald-600"
          />
        </div>
      </div>
    </div>
  );
}
