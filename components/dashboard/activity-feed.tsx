import React from 'react';
import { History, ShoppingBag, Truck, Receipt, UserPlus, Settings } from 'lucide-react';
import { ActivityLogItem } from '@/lib/mock-dashboard-data';

interface ActivityFeedProps {
  activities: ActivityLogItem[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  const getActivityIcon = (type: ActivityLogItem['type']) => {
    switch (type) {
      case 'sale':
        return <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />;
      case 'stock':
        return <Truck className="w-3.5 h-3.5 text-blue-600" />;
      case 'expense':
        return <Receipt className="w-3.5 h-3.5 text-purple-600" />;
      case 'customer':
        return <UserPlus className="w-3.5 h-3.5 text-teal-600" />;
      default:
        return <Settings className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-slate-700" />
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">Recent Activity Audit Feed</h2>
        </div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Audit Log</span>
      </div>

      <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-100">
        {activities.map((act) => (
          <div key={act.id} className="relative flex items-start gap-3 pl-1">
            <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 z-10 mt-0.5">
              {getActivityIcon(act.type)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 truncate">
                  {act.user} <span className="font-normal text-slate-500">({act.role})</span>
                </span>
                <span className="text-[10px] text-slate-400 shrink-0 ml-2">{act.timeAgo}</span>
              </div>
              <p className="text-xs text-slate-800 font-medium leading-tight mt-0.5">{act.action}</p>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">{act.target}</p>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => alert('Opening full activity log trail...')}
        className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors text-center"
      >
        View Complete System Audit Log
      </button>
    </div>
  );
}
