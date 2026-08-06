import React from 'react';

interface PageContainerProps {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function PageContainer({
  title,
  description,
  actions,
  children,
  className = '',
}: PageContainerProps) {
  return (
    <div className={`space-y-6 max-w-7xl mx-auto w-full min-w-0 ${className}`}>
      {(title || description || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200/80 min-w-0">
          <div className="space-y-1 min-w-0 flex-1">
            {title && (
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight break-words min-w-0">
                {title}
              </h1>
            )}
            {description && (
              <p className="text-xs sm:text-sm text-slate-500 font-normal break-words min-w-0">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0 max-w-full">{actions}</div>}
        </div>
      )}

      {children}
    </div>
  );
}
