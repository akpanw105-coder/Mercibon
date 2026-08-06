'use client';

import React from 'react';
import { CheckCircle2, Clock, Circle, User, Calendar } from 'lucide-react';

export interface PurchaseTimelineEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  user: string;
  status: 'completed' | 'current' | 'upcoming';
}

interface PurchaseTimelineProps {
  events: PurchaseTimelineEvent[];
}

export function PurchaseTimeline({ events }: PurchaseTimelineProps) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-900 font-bold text-sm">
        <Clock size={16} className="text-emerald-600" />
        <span>Purchase Order Activity Timeline</span>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {events.map((event) => {
          const isCompleted = event.status === 'completed';
          const isCurrent = event.status === 'current';

          return (
            <div key={event.id} className="relative group">
              {/* Dot */}
              <div
                className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                  isCompleted
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : isCurrent
                    ? 'bg-amber-500 border-amber-500 text-white animate-pulse'
                    : 'bg-white border-slate-300 text-slate-300'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 size={12} />
                ) : isCurrent ? (
                  <Clock size={12} />
                ) : (
                  <Circle size={8} className="fill-current" />
                )}
              </div>

              {/* Content */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4
                    className={`text-xs font-bold ${
                      isCompleted
                        ? 'text-slate-900'
                        : isCurrent
                        ? 'text-amber-800 font-extrabold'
                        : 'text-slate-400'
                    }`}
                  >
                    {event.title}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                    <Calendar size={10} /> {event.date}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{event.description}</p>
                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                  <User size={10} /> Logged by: {event.user}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
