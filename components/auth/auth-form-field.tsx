import React from 'react';

interface AuthFormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

export function AuthFormField({
  id,
  label,
  error,
  helperText,
  icon,
  required,
  className = '',
  ...props
}: AuthFormFieldProps) {
  return (
    <div className="space-y-1.5 text-left">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="block text-xs font-bold text-slate-700 tracking-wide">
          {label}
          {required && <span className="text-rose-500 ml-1" aria-hidden="true">*</span>}
        </label>
      </div>

      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            {icon}
          </div>
        )}
        <input
          id={id}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
          className={`block w-full text-xs sm:text-sm bg-slate-50 border rounded-xl py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all ${
            icon ? 'pl-9' : 'pl-3.5'
          } pr-3.5 ${
            error
              ? 'border-rose-400 focus:border-rose-500 ring-rose-200'
              : 'border-slate-300/80 focus:border-emerald-500'
          } ${className}`}
          {...props}
        />
      </div>

      {error ? (
        <p id={`${id}-error`} className="text-[11px] font-semibold text-rose-600 flex items-center gap-1 mt-1">
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={`${id}-helper`} className="text-[11px] text-slate-400 mt-1">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
