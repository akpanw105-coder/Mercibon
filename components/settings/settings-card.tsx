'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface SettingsCardProps {
  title?: string;
  description?: string;
  icon?: React.ElementType;
  children: React.ReactNode;
  className?: string;
  headerAction?: React.ReactNode;
}

export function SettingsCard({
  title,
  description,
  icon: Icon,
  children,
  className = '',
  headerAction,
}: SettingsCardProps) {
  return (
    <Card className={`border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl overflow-hidden ${className}`}>
      {(title || description || Icon) && (
        <CardHeader className="p-4 sm:p-5 pb-3 border-b border-slate-100 dark:border-slate-800/80 flex flex-row items-center justify-between space-y-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {Icon && <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
              {title && <CardTitle className="text-sm font-extrabold text-slate-900 dark:text-white">{title}</CardTitle>}
            </div>
            {description && (
              <CardDescription className="text-xs text-slate-500 font-medium">
                {description}
              </CardDescription>
            )}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </CardHeader>
      )}
      <CardContent className="p-4 sm:p-5">{children}</CardContent>
    </Card>
  );
}
