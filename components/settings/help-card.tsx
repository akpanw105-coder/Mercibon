'use client';

import React from 'react';
import { BookOpen, LifeBuoy, Send, MessageCircle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function HelpCard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 w-fit">
          <BookOpen className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">User Manual & Training Guide</h4>
        <p className="text-xs text-slate-500 font-medium leading-relaxed">
          Comprehensive guide for cashiers, depot managers, and inventory clerks at Mercibon Ventures.
        </p>
        <Button size="sm" variant="outline" className="w-full text-xs font-bold">
          <FileText className="w-3.5 h-3.5 mr-1" /> Open User Documentation
        </Button>
      </div>

      <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="p-3 rounded-2xl bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 w-fit">
          <LifeBuoy className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Technical Support Desk</h4>
        <p className="text-xs text-slate-500 font-medium leading-relaxed">
          Need assistance with thermal printer configuration, barcode scanners, or offline sync?
        </p>
        <Button size="sm" variant="outline" className="w-full text-xs font-bold">
          <MessageCircle className="w-3.5 h-3.5 mr-1" /> Contact Admin Desk
        </Button>
      </div>

      <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="p-3 rounded-2xl bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 w-fit">
          <Send className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Report System Issue</h4>
        <p className="text-xs text-slate-500 font-medium leading-relaxed">
          Submit feedback, suggest feature improvements, or log unexpected terminal behaviors.
        </p>
        <Button size="sm" variant="outline" className="w-full text-xs font-bold">
          <Send className="w-3.5 h-3.5 mr-1" /> Submit Ticket
        </Button>
      </div>
    </div>
  );
}
