import React from 'react';

interface AuthDividerProps {
  label?: string;
}

export function AuthDivider({ label = 'or continue with' }: AuthDividerProps) {
  return (
    <div className="relative my-5">
      <div className="absolute inset-0 flex items-center" aria-hidden="true">
        <div className="w-full border-t border-slate-200" />
      </div>
      <div className="relative flex justify-center text-xs uppercase tracking-wider">
        <span className="bg-white px-3 font-semibold text-slate-400 text-[10px]">
          {label}
        </span>
      </div>
    </div>
  );
}
