import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'outline';
  size?: 'sm' | 'md';
}

export function Badge({
  className,
  variant = 'default',
  size = 'md',
  ...props
}: BadgeProps) {
  const baseStyles = 'inline-flex items-center font-semibold rounded-full tracking-wide transition-colors';

  const variants = {
    default: 'bg-slate-900 text-white',
    success: 'bg-emerald-100 text-emerald-800 border border-emerald-200/60',
    warning: 'bg-amber-100 text-amber-800 border border-amber-200/60',
    danger: 'bg-rose-100 text-rose-800 border border-rose-200/60',
    info: 'bg-blue-100 text-blue-800 border border-blue-200/60',
    neutral: 'bg-slate-100 text-slate-700 border border-slate-200',
    outline: 'border border-slate-300 text-slate-700 bg-white',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs',
  };

  return (
    <div className={cn(baseStyles, variants[variant], sizes[size], className)} {...props} />
  );
}
