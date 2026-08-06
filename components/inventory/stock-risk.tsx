import React from 'react';
import type { ReactNode } from 'react';
import { Zap, Turtle, Skull, Boxes, Inbox } from 'lucide-react';
import type { InventoryIntelligenceView } from '@/lib/inventory-intelligence';

interface RiskColumnProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  tone: 'emerald' | 'blue' | 'slate' | 'amber';
  children: ReactNode;
}

const TONE_CLASSES: Record<RiskColumnProps['tone'], { badge: string; icon: string }> = {
  emerald: { badge: 'bg-emerald-100 text-emerald-800 border-emerald-300', icon: 'text-emerald-600' },
  blue: { badge: 'bg-blue-100 text-blue-800 border-blue-300', icon: 'text-blue-600' },
  slate: { badge: 'bg-slate-100 text-slate-700 border-slate-300', icon: 'text-slate-600' },
  amber: { badge: 'bg-amber-100 text-amber-800 border-amber-300', icon: 'text-amber-600' },
};

function RiskColumn({ title, subtitle, icon, tone, children }: RiskColumnProps) {
  const toneClass = TONE_CLASSES[tone];
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className={toneClass.icon}>{icon}</span>
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">{title}</h3>
            <p className="text-[10px] text-slate-500">{subtitle}</p>
          </div>
        </div>
      </div>
      <div className="space-y-2 flex-1">
        {children}
      </div>
    </div>
  );
}

interface StockRiskProps {
  intelligence: InventoryIntelligenceView;
}

function EmptyRow({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 py-2 text-xs text-slate-400">
      <Inbox className="w-3.5 h-3.5" />
      {label}
    </div>
  );
}

/** Four-column product velocity / risk panel: fast, slow, dead and overstocked. */
export function StockRiskPanel({ intelligence }: StockRiskProps) {
  const { fastMoving, slowMoving, deadStock, overstocked } = intelligence;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <RiskColumn
        title="Fast Moving"
        subtitle="Top outflow this window"
        icon={<Zap className="w-5 h-5" />}
        tone="emerald"
      >
        {fastMoving.length === 0 ? (
          <EmptyRow label="No outflow recorded yet" />
        ) : (
          fastMoving.map((item) => (
            <div
              key={item.productId}
              className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs"
            >
              <p className="font-bold text-slate-900 truncate">{item.productName}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {item.totalOut} {item.baseUnit} out · {item.avgDailyOut.toFixed(1)}/day
              </p>
            </div>
          ))
        )}
      </RiskColumn>

      <RiskColumn
        title="Slow Moving"
        subtitle="On hand, no outflow this window"
        icon={<Turtle className="w-5 h-5" />}
        tone="blue"
      >
        {slowMoving.length === 0 ? (
          <EmptyRow label="No slow-moving items" />
        ) : (
          slowMoving.map((item) => (
            <div
              key={item.productId}
              className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs"
            >
              <p className="font-bold text-slate-900 truncate">{item.productName}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {item.currentStock} {item.baseUnit} on hand · last move{' '}
                {item.lastMovementAt ? new Date(item.lastMovementAt).toLocaleDateString() : 'never'}
              </p>
            </div>
          ))
        )}
      </RiskColumn>

      <RiskColumn
        title="Dead Stock"
        subtitle="No movement in the dead-stock window"
        icon={<Skull className="w-5 h-5" />}
        tone="slate"
      >
        {deadStock.length === 0 ? (
          <EmptyRow label="No dead stock detected" />
        ) : (
          deadStock.map((item) => (
            <div
              key={item.productId}
              className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs"
            >
              <p className="font-bold text-slate-900 truncate">{item.productName}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {item.currentStock} {item.baseUnit} on hand ·{' '}
                {item.daysSinceLastMovement === null
                  ? 'never moved'
                  : `last move ${item.daysSinceLastMovement} days ago`}
              </p>
            </div>
          ))
        )}
      </RiskColumn>

      <RiskColumn
        title="Overstocked"
        subtitle="Excess above reorder threshold"
        icon={<Boxes className="w-5 h-5" />}
        tone="amber"
      >
        {overstocked.length === 0 ? (
          <EmptyRow label="No overstocked items" />
        ) : (
          overstocked.map((item) => (
            <div
              key={item.productId}
              className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs"
            >
              <p className="font-bold text-slate-900 truncate">{item.productName}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {item.excessQuantity} {item.baseUnit} excess · {item.currentStock} on hand
              </p>
            </div>
          ))
        )}
      </RiskColumn>
    </div>
  );
}
