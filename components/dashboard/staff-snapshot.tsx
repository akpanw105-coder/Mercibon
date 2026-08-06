import React from 'react';
import { Users, UserCheck, ShieldCheck, MapPin } from 'lucide-react';
import { staffSnapshot } from '@/lib/mock-dashboard-data';

export function StaffSnapshotWidget() {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-teal-600" />
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">Staff & Roster Snapshot</h2>
        </div>
        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/80">
          {staffSnapshot.activeNow} Active Now
        </span>
      </div>

      <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200/70">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase">Total Depot Staff</span>
          <p className="text-xl font-black text-slate-900 mt-0.5">{staffSnapshot.totalStaff} Personnel</p>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Primary Owner</span>
          <p className="text-xs font-bold text-slate-800 mt-0.5">{staffSnapshot.ownerName}</p>
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Role Distribution & Shifts
        </span>

        {staffSnapshot.roles.map((role) => (
          <div
            key={role.name}
            className="flex items-center justify-between p-2 rounded-lg bg-slate-50/70 text-xs"
          >
            <span className="font-semibold text-slate-800">{role.name}</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-medium">{role.count} Total</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                {role.active} On Duty
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/60 text-[11px] text-slate-500 flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
        <span>Location: {staffSnapshot.location}</span>
      </div>

      <button
        type="button"
        onClick={() => alert('Opening Staff Management & Permissions Roster...')}
        className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors text-center"
      >
        Manage Staff Accounts & Permissions
      </button>
    </div>
  );
}
