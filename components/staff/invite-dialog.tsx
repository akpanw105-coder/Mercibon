'use client';

import React, { useState } from 'react';
import { Mail, ShieldCheck, Building2, MapPin, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RoleType } from '@/lib/mock-staff-data';

interface InviteDialogProps {
  open: boolean;
  onClose: () => void;
}

export function InviteDialog({ open, onClose }: InviteDialogProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<RoleType>('Cashier');
  const [department, setDepartment] = useState('Sales & Operations');
  const [branch, setBranch] = useState('Etim Edem Park Main Store, Calabar');
  const [welcomeMessage, setWelcomeMessage] = useState(
    'Welcome to Mercibon Ventures team! Please accept this invitation to set up your business management portal credentials.'
  );
  const [isSent, setIsSent] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSent(true);
    setTimeout(() => {
      setIsSent(false);
      setEmail('');
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Send Staff Access Invitation
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Dispatch email token for new team onboarding
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSent ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <Send className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Invitation Dispatched!
            </h4>
            <p className="text-xs text-slate-500">
              An onboarding link has been sent to <strong className="text-slate-800 dark:text-slate-200">{email}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 text-xs overflow-y-auto flex-1">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Staff Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="e.g. staff.member@mercibonventures.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Assign System Role *
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as RoleType)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Owner">Owner</option>
                  <option value="Administrator">Administrator</option>
                  <option value="Store Manager">Store Manager</option>
                  <option value="Cashier">Cashier</option>
                  <option value="Inventory Officer">Inventory Officer</option>
                  <option value="Sales Representative">Sales Representative</option>
                  <option value="Procurement Officer">Procurement Officer</option>
                  <option value="Finance Officer">Finance Officer</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Department
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Sales & Operations">Sales & Operations</option>
                  <option value="Store Management">Store Management</option>
                  <option value="Warehouse & Logistics">Warehouse & Logistics</option>
                  <option value="Finance & Accounts">Finance & Accounts</option>
                  <option value="Procurement">Procurement</option>
                  <option value="Executive">Executive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Assigned Branch Depot *
              </label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="Etim Edem Park Main Store, Calabar">Etim Edem Park Main Store, Calabar</option>
                <option value="Watt Market Annex, Calabar">Watt Market Annex, Calabar</option>
                <option value="Bogobiri Depot, Calabar">Bogobiri Depot, Calabar</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Welcome Message
              </label>
              <textarea
                rows={3}
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="ghost" onClick={onClose} className="h-9 font-semibold">
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white h-9 font-bold">
                <Send className="w-3.5 h-3.5 mr-1.5" /> Send Invitation
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
