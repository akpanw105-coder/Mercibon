'use client';

import React, { useState } from 'react';
import { Download, FileText, Table, FileSpreadsheet, Check, X, Printer } from 'lucide-react';

interface ExportMenuProps {
  reportTitle: string;
}

export function ExportMenu({ reportTitle }: ExportMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<'PDF' | 'Excel' | 'CSV' | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportedFormat, setExportedFormat] = useState<string | null>(null);

  const handleSimulateExport = (format: 'PDF' | 'Excel' | 'CSV') => {
    setSelectedFormat(format);
    setIsExporting(true);

    setTimeout(() => {
      setIsExporting(false);
      setExportedFormat(format);
      setTimeout(() => {
        setExportedFormat(null);
        setSelectedFormat(null);
        setIsOpen(false);
      }, 1800);
    }, 800);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-sm"
      >
        <Download size={14} /> Export Report
      </button>

      {/* Popover Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-5 max-w-sm w-full space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Download size={18} className="text-emerald-600" />
                <h3 className="text-sm font-extrabold text-slate-900">Export Report Document</h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-500 font-medium">
              Select your preferred format to export <strong className="text-slate-800">{reportTitle}</strong>:
            </p>

            {exportedFormat ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <Check size={20} />
                </div>
                <div className="text-xs font-bold text-emerald-900">
                  {exportedFormat} Report Ready!
                </div>
                <p className="text-[11px] text-emerald-700">
                  Document generated for preview. UI placeholder simulation completed.
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-xs">
                {/* PDF Option */}
                <button
                  onClick={() => handleSimulateExport('PDF')}
                  disabled={isExporting}
                  className="w-full p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-slate-50 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-rose-50 text-rose-600 border border-rose-100 group-hover:bg-rose-100">
                      <FileText size={16} />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-slate-900">Export as PDF Document</div>
                      <div className="text-[10px] text-slate-400">Formatted printable PDF statement</div>
                    </div>
                  </div>
                  {isExporting && selectedFormat === 'PDF' && (
                    <span className="text-[10px] font-bold text-emerald-600 animate-pulse">
                      Preparing...
                    </span>
                  )}
                </button>

                {/* Excel Option */}
                <button
                  onClick={() => handleSimulateExport('Excel')}
                  disabled={isExporting}
                  className="w-full p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-slate-50 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:bg-emerald-100">
                      <FileSpreadsheet size={16} />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-slate-900">Export as Excel Workbook (.xlsx)</div>
                      <div className="text-[10px] text-slate-400">Structured raw data tables</div>
                    </div>
                  </div>
                  {isExporting && selectedFormat === 'Excel' && (
                    <span className="text-[10px] font-bold text-emerald-600 animate-pulse">
                      Preparing...
                    </span>
                  )}
                </button>

                {/* CSV Option */}
                <button
                  onClick={() => handleSimulateExport('CSV')}
                  disabled={isExporting}
                  className="w-full p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-slate-50 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 group-hover:bg-blue-100">
                      <Table size={16} />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-slate-900">Export as CSV Data Sheet (.csv)</div>
                      <div className="text-[10px] text-slate-400">Comma-separated ledger format</div>
                    </div>
                  </div>
                  {isExporting && selectedFormat === 'CSV' && (
                    <span className="text-[10px] font-bold text-emerald-600 animate-pulse">
                      Preparing...
                    </span>
                  )}
                </button>

                {/* Print Option */}
                <button
                  onClick={() => {
                    alert('Sending report preview to printer dialog.');
                    setIsOpen(false);
                  }}
                  className="w-full p-3 rounded-xl border border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-colors flex items-center gap-2.5"
                >
                  <div className="p-2 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                    <Printer size={16} />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-slate-900">Print Report Direct</div>
                    <div className="text-[10px] text-slate-400">Browser print view</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
