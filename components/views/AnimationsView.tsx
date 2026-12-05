'use client';

import React from 'react';
import { Activity, Cpu } from 'lucide-react';
import {
  ANIMATION_REGISTRY,
  CUSTOM_ANIMATION_STATES,
} from '@/animation/animationRegistry';
import { ANIMATION_LABELS, PET_PERSONALITIES } from '@/animations/petSprites';
import { PetCharacter } from '@/components/pet/PetCharacter';
import type { PetFSMContext } from '@/pet-engine/stateMachine';
import type {
  CustomPetProfile,
  PawMateSettings,
  PetAnimationState,
} from '@/types/pawmate';

interface AnimationsViewProps {
  settings: PawMateSettings;
  activeCustomPet: CustomPetProfile | null;
  petAnimation: PetAnimationState;
  fsm: PetFSMContext;
  behaviourLog: Array<{ id: string; state: string; caption: string; at: string }>;
  onPreviewAnimation: (anim: PetAnimationState | null) => void;
  onUpdateSettings: (patch: Partial<PawMateSettings>) => void;
}

export function AnimationsView({
  settings,
  activeCustomPet,
  petAnimation,
  fsm,
  behaviourLog,
  onPreviewAnimation,
  onUpdateSettings,
}: AnimationsViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Live Sprite & FSM Inspector */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Animation & FSM State Inspector
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                FSM: {fsm.state} · Animation: {ANIMATION_LABELS[petAnimation]}
              </p>
            </div>
            <Cpu className="h-4 w-4 text-blue-600" />
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 py-6 flex flex-col items-center">
            <PetCharacter
              species={settings.petSpecies}
              style={settings.petStyle}
              palette={settings.petPalette}
              accessory={settings.petAccessory}
              animation={petAnimation}
              size={136}
              cutoutDataUrl={activeCustomPet?.cutoutDataUrl}
              rigColors={activeCustomPet?.rigColors}
              earType={activeCustomPet?.earType}
              onClick={() => onPreviewAnimation('happy')}
            />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {ANIMATION_REGISTRY[petAnimation]?.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <span className="text-slate-500 dark:text-slate-400">Energy</span>
              <p className="mt-0.5 font-mono text-base font-semibold tabular-nums">
                {fsm.energy}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <span className="text-slate-500 dark:text-slate-400">Happiness</span>
              <p className="mt-0.5 font-mono text-base font-semibold tabular-nums">
                {fsm.happiness}%
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                Autonomous Behaviour Engine
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Independently walk, rest, sleep, and play
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ autonomousMode: !settings.autonomousMode })
              }
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                settings.autonomousMode
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {settings.autonomousMode ? 'Autonomous On' : 'Manual'}
            </button>
          </div>
        </section>

        {/* All 14 Animation States + Personality Selector */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Trigger Animation State
              </h3>
              <button
                type="button"
                onClick={() => onPreviewAnimation(null)}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                Return to Autonomous Control
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {[...CUSTOM_ANIMATION_STATES, 'working' as const].map((anim) => {
                const active = petAnimation === anim;
                return (
                  <button
                    key={anim}
                    type="button"
                    onClick={() => onPreviewAnimation(anim)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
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

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Autonomous Behaviour Personality Profile
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {PET_PERSONALITIES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onUpdateSettings({ petPersonality: p.id })}
                  className={`text-left rounded-lg border p-3 transition-colors ${
                    settings.petPersonality === p.id
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {p.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {p.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Live Behaviour Scheduler Log */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="h-4 w-4 text-blue-600" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Recent Autonomous Activity Transitions
          </h3>
        </div>
        {behaviourLog.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Autonomous transitions appear here as your pet wanders, rests, plays, and reacts independently.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {behaviourLog.slice(0, 8).map((item) => (
              <div key={item.id} className="py-2 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                    {item.state}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {item.caption}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-slate-400">
                  {item.at}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
