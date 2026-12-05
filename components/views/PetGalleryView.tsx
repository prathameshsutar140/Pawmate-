'use client';

import React, { useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import {
  CHARACTER_STYLES,
  GALLERY_SPECIES_ORDER,
  SPECIES_INFO,
} from '@/animations/petSprites';
import { PetCharacter } from '@/components/pet/PetCharacter';
import type {
  CharacterStyle,
  PawMateSettings,
  PetAnimationState,
  PetSpecies,
} from '@/types/pawmate';

interface PetGalleryViewProps {
  settings: PawMateSettings;
  onSelectBuiltinAnimal: (species: PetSpecies, style: CharacterStyle) => void;
}

export function PetGalleryView({
  settings,
  onSelectBuiltinAnimal,
}: PetGalleryViewProps) {
  const [styleFilter, setStyleFilter] = useState<CharacterStyle | 'all'>('all');
  const [search, setSearch] = useState('');
  const [previewSpecies, setPreviewSpecies] = useState<PetSpecies>(
    settings.petSpecies === 'custom' ? 'puppy' : settings.petSpecies
  );
  const [previewStyle, setPreviewStyle] = useState<CharacterStyle>(
    settings.petStyle
  );
  const [previewAnim, setPreviewAnim] = useState<PetAnimationState>('idle');

  const filteredSpecies = useMemo(() => {
    return GALLERY_SPECIES_ORDER.filter((sp) => {
      const info = SPECIES_INFO[sp];
      const matchesSearch =
        !search.trim() ||
        info.name.toLowerCase().includes(search.toLowerCase()) ||
        info.defaultPetName.toLowerCase().includes(search.toLowerCase()) ||
        info.role.toLowerCase().includes(search.toLowerCase());
      const matchesStyle =
        styleFilter === 'all' || info.defaultStyle === styleFilter;
      return matchesSearch && matchesStyle;
    });
  }, [search, styleFilter]);

  const previewInfo = SPECIES_INFO[previewSpecies] ?? SPECIES_INFO.puppy;

  return (
    <div className="space-y-6">
      {/* Interactive Preview Stage + 15 Original Species Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Preview Inspector */}
        <section className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 lg:sticky lg:top-24">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Companion Preview
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {previewInfo.defaultPetName} ({previewInfo.name})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {previewInfo.role} · {previewInfo.idleQuirk}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 py-6 flex flex-col items-center">
            <PetCharacter
              species={previewSpecies}
              style={previewStyle}
              palette={settings.petPalette}
              accessory={settings.petAccessory}
              animation={previewAnim}
              size={132}
              onClick={() => setPreviewAnim('happy')}
            />
            <div className="mt-3 flex flex-wrap justify-center gap-1.5 px-2">
              {(['idle', 'walking_right', 'jumping', 'dancing', 'sleeping'] as const).map(
                (a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setPreviewAnim(a)}
                    className={`px-2 py-1 text-[11px] font-medium rounded-md border ${
                      previewAnim === a
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {a.replace('_', ' ')}
                  </button>
                )
              )}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Art Style
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {CHARACTER_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setPreviewStyle(st.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md border text-left truncate ${
                    previewStyle === st.id
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectBuiltinAnimal(previewSpecies, previewStyle)}
            className="w-full py-2.5 px-4 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Select {previewInfo.defaultPetName} for Desktop
          </button>
        </section>

        {/* 15 Animal Cards */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Original Animal Collection (15 Species)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Each companion has unique idle behaviours, tricks, and reactions
              </p>
            </div>

            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter animals..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Style Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setStyleFilter('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                styleFilter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              All Styles
            </button>
            {CHARACTER_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStyleFilter(st.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                  styleFilter === st.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredSpecies.map((sp) => {
              const info = SPECIES_INFO[sp];
              const isPreviewed = previewSpecies === sp;
              const isActive =
                settings.petSpecies === sp &&
                !settings.activePetId.startsWith('custom_');
              return (
                <button
                  key={sp}
                  type="button"
                  onClick={() => {
                    setPreviewSpecies(sp);
                    setPreviewStyle(info.defaultStyle);
                  }}
                  className={`text-left rounded-xl border p-3.5 transition-colors flex flex-col justify-between ${
                    isPreviewed
                      ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="capitalize">{info.defaultPersonality}</span>
                    {isActive ? (
                      <span className="text-blue-600 dark:text-blue-400 font-medium">
                        Active
                      </span>
                    ) : (
                      <Eye className="h-3.5 w-3.5 opacity-60" />
                    )}
                  </div>
                  <div className="my-2 flex justify-center">
                    <PetCharacter
                      species={sp}
                      style={info.defaultStyle}
                      palette={settings.petPalette}
                      accessory="none"
                      animation={isPreviewed ? 'happy' : 'idle'}
                      size={74}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {info.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {info.defaultPetName} · Trick: {info.trickLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
