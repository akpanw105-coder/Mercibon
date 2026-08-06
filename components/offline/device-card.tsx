'use client';

import React from 'react';
import { DeviceInfo } from '@/lib/mock-offline-data';
import { Smartphone, Laptop, Tablet, Monitor, Clock, MapPin, Globe, Trash2, RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface DeviceCardProps {
  device: DeviceInfo;
  onRemoveDevice?: (deviceId: string) => void;
  onSyncDevice?: (deviceId: string) => void;
}

export function DeviceCard({ device, onRemoveDevice, onSyncDevice }: DeviceCardProps) {
  const getDeviceIcon = (type: DeviceInfo['type']) => {
    switch (type) {
      case 'POS Terminal':
        return Monitor;
      case 'Tablet':
        return Tablet;
      case 'Desktop Laptop':
        return Laptop;
      case 'Mobile Handheld':
        return Smartphone;
    }
  };

  const IconComponent = getDeviceIcon(device.type);

  return (
    <Card className={`border transition-all shadow-sm ${
      device.isCurrentDevice
        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20'
        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
    }`}>
      <CardContent className="p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-xl shrink-0 ${
              device.isCurrentDevice
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}>
              <IconComponent className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {device.name}
                </h4>
                {device.isCurrentDevice && (
                  <Badge variant="success" size="sm">
                    This Device
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {device.type} • {device.os}
              </p>
            </div>
          </div>

          <Badge
            variant={device.status === 'Active' ? 'success' : device.status === 'Idle' ? 'warning' : 'outline'}
            size="sm"
          >
            {device.status}
          </Badge>
        </div>

        {/* Technical Metadata */}
        <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-slate-500">
              <Globe className="w-3.5 h-3.5 text-blue-500" /> Browser:
            </span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[180px]">
              {device.browser}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-rose-500" /> Location:
            </span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {device.location} ({device.ipAddress})
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-slate-500">
              <Clock className="w-3.5 h-3.5 text-amber-500" /> Last Sync:
            </span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {device.lastSync}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
          {onSyncDevice && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onSyncDevice(device.id)}
              className="text-xs h-8 font-semibold text-blue-600 border-blue-200 hover:bg-blue-50"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Request Remote Sync
            </Button>
          )}

          {!device.isCurrentDevice && onRemoveDevice && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onRemoveDevice(device.id)}
              className="text-xs h-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" /> Deauthorize
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
