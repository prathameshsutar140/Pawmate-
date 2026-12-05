'use client';

import React from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { PetCharacter } from '@/components/pet/PetCharacter';
import type { CustomPetProfile, PawMateSettings } from '@/types/pawmate';

interface MyPetsViewProps {
  settings: PawMateSettings;
  pets: CustomPetProfile[];
  onActivatePet: (pet: CustomPetProfile) => void;
  onDeletePet: (id: string) => void;
  onOpenStudio: () => void;
  onOpenGallery: () => void;
}

export function MyPetsView({
  settings,
  pets,
  onActivatePet,
  onDeletePet,
  onOpenStudio,
  onOpenGallery,
}: MyPetsViewProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            My Saved Companions
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Store multiple companions locally; only the selected active pet appears on your Windows desktop by default.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenGallery}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Browse Pet Gallery
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Make My Pet Alive
          </button>
        </div>
      </section>

      {pets.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            No custom uploaded pets yet
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Upload a photograph of your own cat, dog, rabbit, or bird in Make My Pet Alive to generate a transparent animated companion, or adopt one of our 15 original animals from the Pet Gallery.
          </p>
          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onOpenStudio}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            >
              Upload My Pet Photo
            </button>
            <button
              type="button"
              onClick={onOpenGallery}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Open Pet Gallery
            </button>
          </div>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pets.map((pet) => {
          const isActive = settings.activePetId === pet.id;
          return (
            <div
              key={pet.id}
              className={`rounded-xl border bg-white dark:bg-slate-900 p-5 flex flex-col justify-between ${
                isActive
                  ? 'border-blue-600'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {pet.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                    {pet.species} · {pet.personality} · {pet.style.replace('_', ' ')}
                  </p>
                </div>
                {!pet.isBuiltin && (
                  <button
                    type="button"
                    onClick={() => onDeletePet(pet.id)}
                    aria-label={`Delete ${pet.name}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="my-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 py-4 flex justify-center">
                <PetCharacter
                  species={pet.species}
                  style={pet.style}
                  palette={pet.palette}
                  accessory={pet.accessory}
                  animation={isActive ? 'happy' : 'idle'}
                  size={104}
                  cutoutDataUrl={pet.cutoutDataUrl}
                  rigColors={pet.rigColors}
                  earType={pet.earType}
                />
              </div>

              <button
                type="button"
                onClick={() => onActivatePet(pet)}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {isActive && <Check className="h-3.5 w-3.5" />}
                {isActive ? 'Active on Desktop' : 'Set as Active Pet'}
              </button>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
