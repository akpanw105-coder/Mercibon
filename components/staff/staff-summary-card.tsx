'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface StaffSummaryCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: LucideIcon;
  colorScheme?: 'emerald' | 'blue' | 'purple' | 'amber' | 'rose' | 'slate';
  badgeText?: string;
  progressPercent?: number;
}

export function StaffSummaryCard({
  title,
  value,
  subtitle,
  icon: IconComponent,
  colorScheme = 'emerald',
  badgeText,
  progressPercent,
}: StaffSummaryCardProps) {
  const getColorClasses = (scheme: string) => {
    switch (scheme) {
      case 'emerald':
        return {
          iconBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
          progressBg: 'bg-emerald-600',
        };
      case 'blue':
        return {
          iconBg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
          progressBg: 'bg-blue-600',
        };
      case 'purple':
        return {
          iconBg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
          progressBg: 'bg-purple-600',
        };
      case 'amber':
        return {
          iconBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
          progressBg: 'bg-amber-600',
        };
      case 'rose':
        return {
          iconBg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
          progressBg: 'bg-rose-600',
        };
      default:
        return {
          iconBg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
          progressBg: 'bg-slate-600',
        };
    }
  };

  const style = getColorClasses(colorScheme);

  return (
    <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            {title}
          </span>
          <div className={`p-2 rounded-xl ${style.iconBg}`}>
            <IconComponent className="w-5 h-5" />
          </div>
        </div>

        <div className="flex items-baseline justify-between">
          <h3 className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
            {value}
          </h3>
          {badgeText && (
            <Badge variant={colorScheme === 'rose' || colorScheme === 'amber' ? 'warning' : 'success'} size="sm">
              {badgeText}
            </Badge>
          )}
        </div>

        {progressPercent !== undefined && (
          <div className="space-y-1">
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${style.progressBg} transition-all duration-300`}
                style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              />
            </div>
          </div>
        )}

        <p className="text-xs text-slate-500 font-medium">{subtitle}</p>
      </CardContent>
    </Card>
  );
}
