'use client';

import React from 'react';
import {
  Anchor,
  Eye,
  MousePointerClick,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PetCharacter } from '@/components/pet/PetCharacter';
import { playPawSound } from '@/services/soundEngine';
import type {
  CursorSensitivity,
  CustomPetProfile,
  PawMateSettings,
  PetAccessory,
  PetAnimationState,
  PetPalette,
  PetPositionMode,
} from '@/types/pawmate';

interface CustomisationViewProps {
  settings: PawMateSettings;
  activeCustomPet: CustomPetProfile | null;
  petAnimation: PetAnimationState;
  onUpdateSettings: (patch: Partial<PawMateSettings>) => void;
  onSnapTaskbar: () => void;
}

const PALETTES: Array<{ id: PetPalette; label: string }> = [
  { id: 'classic', label: 'Classic' },
  { id: 'midnight', label: 'Midnight' },
  { id: 'sakura', label: 'Sakura' },
  { id: 'sage', label: 'Sage' },
  { id: 'golden', label: 'Golden' },
];

const ACCESSORIES: Array<{ id: PetAccessory; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'scarf', label: 'Cobalt Scarf' },
  { id: 'collar', label: 'Bell Collar' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'sprout', label: 'Leaf Sprout' },
  { id: 'crown', label: 'Star Crown' },
];

const POSITION_MODES: Array<{
  id: PetPositionMode;
  label: string;
  desc: string;
}> = [
  { id: 'taskbar', label: 'Taskbar Mode', desc: 'Sits right above Windows taskbar' },
  { id: 'desktop', label: 'Desktop Mode', desc: 'Rests near lower desktop area' },
  { id: 'floating', label: 'Floating Mode', desc: 'Explores open screen area' },
  { id: 'fixed', label: 'Fixed Mode', desc: 'Stays locked where placed' },
];

export function CustomisationView({
  settings,
  activeCustomPet,
  petAnimation,
  onUpdateSettings,
  onSnapTaskbar,
}: CustomisationViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Live Windows Taskbar Preview */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {settings.petName} Appearance & Audio
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {settings.positionMode} mode · Scale {settings.petScale.toFixed(2)}x · Speed{' '}
              {settings.petSpeed.toFixed(1)}x
            </p>
          </div>

          <div className="my-5 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-gradient-to-b from-slate-100 to-slate-200 dark:from-slate-950 dark:to-slate-900">
            <div className="h-52 flex items-end justify-center pb-1">
              <PetCharacter
                species={settings.petSpecies}
                style={settings.petStyle}
                palette={settings.petPalette}
                accessory={settings.petAccessory}
                animation={petAnimation}
                size={Math.round(120 * settings.petScale)}
                cutoutDataUrl={activeCustomPet?.cutoutDataUrl}
                rigColors={activeCustomPet?.rigColors}
                earType={activeCustomPet?.earType}
              />
            </div>
            <div className="h-10 bg-slate-200/90 dark:bg-slate-800/95 border-t border-slate-300 dark:border-slate-700 px-4 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
              <span>Start · Search · PawMate</span>
              <span className="font-mono tabular-nums">Windows Taskbar</span>
            </div>
          </div>

          {/* Sound Controls */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                {settings.soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-blue-600" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-400" />
                )}
                Gentle Sound Effects
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    playPawSound('happy', true, settings.soundVolume || 0.4)
                  }
                  className="px-2.5 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                >
                  Test Sound
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ soundEnabled: !settings.soundEnabled })
                  }
                  className={`px-3 py-1 text-xs font-medium rounded-lg border ${
                    settings.soundEnabled
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {settings.soundEnabled ? 'Sound On' : 'Muted'}
                </button>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                <span>Volume</span>
                <span className="font-mono tabular-nums">
                  {Math.round(settings.soundVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.soundVolume}
                onChange={(e) =>
                  onUpdateSettings({ soundVolume: Number(e.target.value) })
                }
                className="w-full accent-blue-600"
              />
            </div>
          </div>
        </section>

        {/* Customisation Parameters */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Name
              </label>
              <input
                type="text"
                maxLength={24}
                value={settings.petName}
                onChange={(e) => onUpdateSettings({ petName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                <span>Character Size</span>
                <span className="font-mono tabular-nums">
                  {settings.petScale.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min={0.7}
                max={1.4}
                step={0.05}
                value={settings.petScale}
                onChange={(e) =>
                  onUpdateSettings({ petScale: Number(e.target.value) })
                }
                className="w-full accent-blue-600 mt-2"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                <span>Movement Speed</span>
                <span className="font-mono tabular-nums">
                  {settings.petSpeed.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={settings.petSpeed}
                onChange={(e) =>
                  onUpdateSettings({ petSpeed: Number(e.target.value) })
                }
                className="w-full accent-blue-600 mt-2"
              />
            </div>
          </div>

          {/* Coat Palette */}
          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
              Coat Palette
            </p>
            <div className="flex flex-wrap gap-2">
              {PALETTES.map((pal) => (
                <button
                  key={pal.id}
                  type="button"
                  onClick={() => onUpdateSettings({ petPalette: pal.id })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                    settings.petPalette === pal.id
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {pal.label}
                </button>
              ))}
            </div>
          </div>

          {/* Accessories */}
          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
              Accessories
            </p>
            <div className="flex flex-wrap gap-2">
              {ACCESSORIES.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => onUpdateSettings({ petAccessory: acc.id })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                    settings.petAccessory === acc.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Position Modes */}
          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
              Windows Desktop Position Mode
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {POSITION_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({
                      positionMode: m.id,
                      taskbarSnap: m.id === 'taskbar',
                    });
                    if (m.id === 'taskbar') onSnapTaskbar();
                  }}
                  className={`text-left rounded-lg border p-2.5 transition-colors ${
                    settings.positionMode === m.id
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {m.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {m.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Cursor Tracking & Overlay Flags */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Cursor Interaction Sensitivity
              </span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(['low', 'medium', 'high'] as CursorSensitivity[]).map((sens) => (
                  <button
                    key={sens}
                    type="button"
                    onClick={() => onUpdateSettings({ cursorSensitivity: sens })}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize ${
                      settings.cursorSensitivity === sens
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sens}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ cursorTracking: !settings.cursorTracking })
                }
                className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium"
              >
                <span className="inline-flex items-center gap-2">
                  <Eye className="h-3.5 w-3.5 text-blue-600" />
                  Eye Cursor Tracking
                </span>
                <span>{settings.cursorTracking ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ followCursor: !settings.followCursor })
                }
                className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium"
              >
                <span className="inline-flex items-center gap-2">
                  <MousePointerClick className="h-3.5 w-3.5 text-blue-600" />
                  Chase / Follow Cursor
                </span>
                <span>{settings.followCursor ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ alwaysOnTop: !settings.alwaysOnTop })
                }
                className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium"
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                  Always on Top
                </span>
                <span>{settings.alwaysOnTop ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={onSnapTaskbar}
                className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium"
              >
                <span className="inline-flex items-center gap-2">
                  <Anchor className="h-3.5 w-3.5 text-blue-600" />
                  Snap to Taskbar
                </span>
                <span>Reset</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
