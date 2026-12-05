'use client';

import React from 'react';
import { Anchor, Eye, MousePointerClick, ShieldCheck } from 'lucide-react';
import {
  ANIMATION_LABELS,
  SPECIES_INFO,
} from '@/animations/petSprites';
import { PetCharacter } from '@/components/pet/PetCharacter';
import type {
  PawMateSettings,
  PetAccessory,
  PetAnimationState,
  PetPalette,
  PetSpecies,
} from '@/types/pawmate';

interface CharacterStudioViewProps {
  settings: PawMateSettings;
  petAnimation: PetAnimationState;
  onUpdateSettings: (patch: Partial<PawMateSettings>) => void;
  onPreviewAnimation: (anim: PetAnimationState | null) => void;
  onSnapTaskbar: () => void;
}

const SPECIES_LIST: PetSpecies[] = ['shiba', 'cat', 'panda', 'bunny'];
const PALETTES: Array<{ id: PetPalette; label: string }> = [
  { id: 'classic', label: 'Classic' },
  { id: 'midnight', label: 'Midnight' },
  { id: 'sakura', label: 'Sakura' },
  { id: 'sage', label: 'Sage' },
];
const ACCESSORIES: Array<{ id: PetAccessory; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'glasses', label: 'Reading Glasses' },
  { id: 'scarf', label: 'Cobalt Scarf' },
  { id: 'headphones', label: 'Focus Headphones' },
  { id: 'sprout', label: 'Leaf Sprout' },
];
const ANIMATIONS: PetAnimationState[] = [
  'idle',
  'walking',
  'working',
  'happy',
  'surprised',
  'sleeping',
];

export function CharacterStudioView({
  settings,
  petAnimation,
  onUpdateSettings,
  onPreviewAnimation,
  onSnapTaskbar,
}: CharacterStudioViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Live Windows Taskbar Preview Stage */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {settings.petName} Preview Stage
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Simulated Windows 11 taskbar alignment · {ANIMATION_LABELS[petAnimation]}
            </p>
          </div>

          {/* Simulated Desktop + Windows Taskbar */}
          <div className="my-5 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-gradient-to-b from-slate-100 to-slate-200 dark:from-slate-950 dark:to-slate-900">
            <div className="h-56 flex items-end justify-center pb-1">
              <PetCharacter
                species={settings.petSpecies}
                palette={settings.petPalette}
                accessory={settings.petAccessory}
                animation={petAnimation}
                size={Math.round(128 * settings.petScale)}
                onClick={() => onPreviewAnimation('happy')}
              />
            </div>
            {/* Simulated Windows Taskbar */}
            <div className="h-10 bg-slate-200/90 dark:bg-slate-800/95 border-t border-slate-300 dark:border-slate-700 px-4 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-3">
                <span className="font-medium">Start</span>
                <span>Search</span>
                <span>PawMate</span>
              </div>
              <span className="font-mono tabular-nums">Windows Taskbar</span>
            </div>
          </div>

          {/* Animation Tester */}
          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
              Test Sprite Animation State
            </p>
            <div className="grid grid-cols-3 gap-2">
              {ANIMATIONS.map((anim) => {
                const active = petAnimation === anim;
                return (
                  <button
                    key={anim}
                    type="button"
                    onClick={() => onPreviewAnimation(anim)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {ANIMATION_LABELS[anim]}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Character Selection & Customisation Controls */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Companion Species & Customisation
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Changes sync immediately to your floating desktop pet overlay.
            </p>
          </div>

          {/* Species Picker */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SPECIES_LIST.map((sp) => {
              const info = SPECIES_INFO[sp];
              const active = settings.petSpecies === sp;
              return (
                <button
                  key={sp}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      petSpecies: sp,
                      petName: info.defaultPetName,
                    })
                  }
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex justify-center mb-1.5">
                    <PetCharacter
                      species={sp}
                      palette={settings.petPalette}
                      accessory={settings.petAccessory}
                      animation="idle"
                      size={56}
                    />
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 text-center">
                    {info.name}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Name & Scale */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="pet-name"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Companion Name
              </label>
              <input
                id="pet-name"
                type="text"
                maxLength={24}
                value={settings.petName}
                onChange={(e) => onUpdateSettings({ petName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                <label htmlFor="pet-scale">Sprite Scale</label>
                <span className="font-mono tabular-nums">
                  {settings.petScale.toFixed(2)}x
                </span>
              </div>
              <input
                id="pet-scale"
                type="range"
                min={0.75}
                max={1.35}
                step={0.05}
                value={settings.petScale}
                onChange={(e) =>
                  onUpdateSettings({ petScale: Number(e.target.value) })
                }
                className="w-full accent-blue-600 mt-2"
              />
            </div>
          </div>

          {/* Color Palette */}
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
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    settings.petPalette === pal.id
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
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
              Accessory
            </p>
            <div className="flex flex-wrap gap-2">
              {ACCESSORIES.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => onUpdateSettings({ petAccessory: acc.id })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    settings.petAccessory === acc.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Window Behavior Controls */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ followCursor: !settings.followCursor })
              }
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <span className="inline-flex items-center gap-2">
                <MousePointerClick className="h-4 w-4 text-blue-600" />
                Follow Cursor
              </span>
              <span>{settings.followCursor ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ alwaysOnTop: !settings.alwaysOnTop })
              }
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                Always on Top
              </span>
              <span>{settings.alwaysOnTop ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ clickThrough: !settings.clickThrough })
              }
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <span className="inline-flex items-center gap-2">
                <Eye className="h-4 w-4 text-blue-600" />
                Click-Through Mode
              </span>
              <span>{settings.clickThrough ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={onSnapTaskbar}
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <span className="inline-flex items-center gap-2">
                <Anchor className="h-4 w-4 text-blue-600" />
                Snap Above Taskbar
              </span>
              <span>Reset Pos</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
