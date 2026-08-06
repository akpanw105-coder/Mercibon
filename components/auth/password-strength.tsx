'use client';

import React from 'react';

interface PasswordStrengthProps {
  password?: string;
}

export function PasswordStrength({ password = '' }: PasswordStrengthProps) {
  if (!password) return null;

  const getStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };

  const score = getStrength(password);

  const levels = [
    { label: 'Weak', color: 'bg-rose-500', text: 'text-rose-600' },
    { label: 'Fair', color: 'bg-amber-500', text: 'text-amber-600' },
    { label: 'Good', color: 'bg-blue-500', text: 'text-blue-600' },
    { label: 'Strong', color: 'bg-emerald-600', text: 'text-emerald-700' },
  ];

  const currentLevel = levels[Math.max(0, score - 1)] || levels[0];

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className="text-slate-500">Password Strength:</span>
        <span className={currentLevel.text}>{currentLevel.label}</span>
      </div>

      <div className="grid grid-cols-4 gap-1.5 h-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-full rounded-full transition-all duration-300 ${
              step <= score ? currentLevel.color : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      <p className="text-[10px] text-slate-400 leading-tight">
        Must contain at least 8 characters, 1 uppercase letter, 1 number, and 1 special character.
      </p>
    </div>
  );
}
