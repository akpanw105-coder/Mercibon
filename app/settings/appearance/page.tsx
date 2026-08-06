'use client';

import React, { useState } from 'react';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { SettingsSection } from '@/components/settings/settings-section';
import { SettingsGroup } from '@/components/settings/settings-group';
import { SelectSetting } from '@/components/settings/select-setting';
import { ToggleSetting } from '@/components/settings/toggle-setting';
import { ThemePreview } from '@/components/settings/theme-preview';
import { ColorPickerCard } from '@/components/settings/color-picker-card';
import { Palette, Save, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AppearanceSettingsPage() {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [accentColor, setAccentColor] = useState('emerald');
  const [compactMode, setCompactMode] = useState(false);
  const [fontSize, setFontSize] = useState('Medium (14px)');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <SettingsHeader
        title="Theme & Visual Appearance"
        description="Customize dark mode preferences, brand accent color schemes, UI component density, and font scaling."
        actionButton={
          <Button
            onClick={handleSave}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 px-4"
          >
            {saved ? (
              <>
                <CheckCircle2 className="w-4 h-4 mr-1.5" /> Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-1.5" /> Save Theme
              </>
            )}
          </Button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <SettingsSidebar />

        <div className="flex-1 space-y-6">
          {/* Theme Selector */}
          <SettingsSection title="Display Mode Theme">
            <ThemePreview currentTheme={theme} onSelectTheme={setTheme} />
          </SettingsSection>

          {/* Accent Color Picker */}
          <SettingsSection title="Brand Primary Accent Color">
            <ColorPickerCard selectedColor={accentColor} onSelectColor={setAccentColor} />
          </SettingsSection>

          {/* Display Density */}
          <SettingsSection title="UI Density & Font Scale">
            <SettingsGroup>
              <ToggleSetting
                title="Compact Table Mode"
                description="Reduce padding on POS cart list and stock tables for high data density."
                checked={compactMode}
                onCheckedChange={setCompactMode}
              />
              <SelectSetting
                title="Base Interface Font Size"
                description="Text sizing for touch screens and desktop displays."
                value={fontSize}
                onChange={setFontSize}
                options={['Small (12px)', 'Medium (14px)', 'Large (16px)']}
              />
            </SettingsGroup>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
