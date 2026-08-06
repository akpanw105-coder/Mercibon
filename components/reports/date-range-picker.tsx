'use client';

import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronDown, Check } from 'lucide-react';

export type DatePreset =
  | 'today'
  | 'yesterday'
  | 'this_week'
  | 'this_month'
  | 'last_month'
  | 'custom';

interface DateRangePickerProps {
  onPresetChange?: (preset: DatePreset) => void;
  onCustomRangeChange?: (startDate: string, endDate: string) => void;
}

export function DateRangePicker({
  onPresetChange,
  onCustomRangeChange,
}: DateRangePickerProps) {
  const [selectedPreset, setSelectedPreset] = useState<DatePreset>('this_month');
  const [isOpen, setIsOpen] = useState(false);
  const [startDate, setStartDate] = useState('2026-08-01');
  const [endDate, setEndDate] = useState('2026-08-02');

  const presets: { id: DatePreset; label: string }[] = [
    { id: 'today', label: 'Today (Aug 2)' },
    { id: 'yesterday', label: 'Yesterday (Aug 1)' },
    { id: 'this_week', label: 'This Week' },
    { id: 'this_month', label: 'This Month (Aug 2026)' },
    { id: 'last_month', label: 'Last Month (Jul 2026)' },
    { id: 'custom', label: 'Custom Date Range...' },
  ];

  const handleSelectPreset = (preset: DatePreset) => {
    setSelectedPreset(preset);
    if (onPresetChange) onPresetChange(preset);
    if (preset !== 'custom') {
      setIsOpen(false);
    }
  };

  const handleApplyCustom = () => {
    if (onCustomRangeChange) onCustomRangeChange(startDate, endDate);
    setIsOpen(false);
  };

  const currentLabel = presets.find((p) => p.id === selectedPreset)?.label || 'Select Date';

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 hover:border-emerald-500 hover:bg-slate-50 transition-colors shadow-xs"
      >
        <CalendarIcon size={14} className="text-emerald-600" />
        <span>{currentLabel}</span>
        <ChevronDown size={14} className="text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl z-30 p-3 space-y-2">
          <div className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 px-2 py-1">
            Date Range Filter
          </div>

          <div className="space-y-1">
            {presets.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset.id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedPreset === preset.id
                    ? 'bg-emerald-50 text-emerald-900 font-bold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{preset.label}</span>
                {selectedPreset === preset.id && <Check size={14} className="text-emerald-600" />}
              </button>
            ))}
          </div>

          {selectedPreset === 'custom' && (
            <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <button
                onClick={handleApplyCustom}
                className="w-full py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors"
              >
                Apply Custom Range
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
