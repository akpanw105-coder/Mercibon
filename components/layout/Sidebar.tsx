'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Boxes,
  Users,
  Truck,
  ShoppingBag,
  Receipt,
  BarChart3,
  UserCheck,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  Store,
  Wifi,
} from 'lucide-react';
import { navigationItems } from '@/lib/navigation';
import { BrandingHeader } from './BrandingHeader';
import { defaultBranding } from '@/lib/branding';
import { Badge } from '@/components/ui/badge';

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Boxes,
  Users,
  Truck,
  ShoppingBag,
  Receipt,
  BarChart3,
  UserCheck,
  Bell,
  Settings,
  Wifi,
};

export function Sidebar({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onMobileClose,
}: SidebarProps) {
  const pathname = usePathname();

  const isRouteActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  const categories = [
    { key: 'core', label: 'Core Operations' },
    { key: 'operations', label: 'Inventory & Trade' },
    { key: 'management', label: 'Reports & Admin' },
    { key: 'system', label: 'System' },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-300">
      {/* Top Branding Section */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80 shrink-0">
        <div className="flex items-center min-w-0">
          <BrandingHeader collapsed={collapsed} className="text-white" />
        </div>
        {/* Mobile close button */}
        <button
          onClick={onMobileClose}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links List */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
        {categories.map((cat) => {
          const catItems = navigationItems.filter((item) => item.category === cat.key);
          if (catItems.length === 0) return null;

          return (
            <div key={cat.key} className="space-y-1">
              {!collapsed && (
                <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  {cat.label}
                </p>
              )}
              <nav aria-label={cat.label} className="space-y-1">
                {catItems.map((item) => {
                  const IconComponent = iconMap[item.iconName] || Package;
                  const active = isRouteActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onMobileClose}
                      className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 relative ${
                        active
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/40 font-semibold'
                          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      }`}
                      title={collapsed ? item.title : undefined}
                    >
                      <IconComponent
                        className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                          active ? 'text-white' : 'text-slate-400 group-hover:text-emerald-400'
                        }`}
                      />

                      {!collapsed && (
                        <span className="truncate flex-1">{item.title}</span>
                      )}

                      {!collapsed && item.badge && (
                        <Badge
                          variant={active ? 'outline' : 'success'}
                          size="sm"
                          className={active ? 'bg-emerald-700 text-white border-none' : ''}
                        >
                          {item.badge}
                        </Badge>
                      )}

                      {/* Active indicator bar */}
                      {active && (
                        <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-full" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          );
        })}
      </div>

      {/* Footer / Offline Status Info */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/60 shrink-0">
        {!collapsed ? (
          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium text-slate-300">Offline Engine Ready</span>
            </div>
            <span className="text-slate-500 font-mono text-[10px]">
              {defaultBranding.version}
            </span>
          </div>
        ) : (
          <div className="flex justify-center" title="Offline Engine Ready">
            <Wifi className="w-4 h-4 text-emerald-500" />
          </div>
        )}
      </div>

      {/* Desktop Collapse Toggle */}
      {onToggleCollapse && (
        <div className="hidden lg:flex border-t border-slate-800/80 p-2 justify-end">
          <button
            onClick={onToggleCollapse}
            className="w-full flex items-center justify-center p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                <ChevronLeft className="w-4 h-4" />
                <span>Collapse Sidebar</span>
              </div>
            )}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 bottom-0 z-30 transition-all duration-300 border-r border-slate-800 shadow-xl ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop & Menu */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-50 animate-in slide-in-from-left duration-250">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
