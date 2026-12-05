'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  ImagePlus,
  Layers,
  Lock,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import { CUSTOM_ANIMATION_STATES, getAnimationMetadata } from '@/animation/animationRegistry';
import {
  ANIMATION_LABELS,
  CHARACTER_STYLES,
  PET_PERSONALITIES,
} from '@/animations/petSprites';
import { PetCharacter } from '@/components/pet/PetCharacter';
import {
  buildArticulatedSpriteSheet,
  processPetPhotoCutout,
  readFileAsDataUrl,
  validatePetImageFile,
} from '@/services/imageService';
import type {
  CharacterStyle,
  CustomPetProfile,
  CustomPetRigColors,
  PawMateSettings,
  PetAnimationState,
  PetPersonality,
  PetSpecies,
} from '@/types/pawmate';

interface MyPetStudioViewProps {
  settings: PawMateSettings;
  onUpdateSettings: (patch: Partial<PawMateSettings>) => void;
  onSaveCustomPet: (pet: CustomPetProfile, activateNow: boolean) => Promise<unknown>;
  analyzePetPhoto?: (payload: {
    imageDataUrl: string;
    petName: string;
    style: CharacterStyle;
  }) => Promise<{
    species: PetSpecies;
    personality: PetPersonality;
    earType: CustomPetProfile['earType'];
    rigColors: CustomPetRigColors;
    tagline: string;
    source: 'gemini' | 'offline';
    error?: string;
  }>;
  onActivateComplete: () => void;
}

const DEFAULT_RIG_COLORS: CustomPetRigColors = {
  coatPrimary: '#D9A066',
  coatSecondary: '#8B5A2B',
  belly: '#FFF9F2',
  earInner: '#F5C4C4',
  nose: '#1E293B',
  cheek: '#FCA5A5',
};

export function MyPetStudioView({
  settings,
  onUpdateSettings,
  onSaveCustomPet,
  analyzePetPhoto,
  onActivateComplete,
}: MyPetStudioViewProps) {
  const [rawImageUrl, setRawImageUrl] = useState<string>('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [petName, setPetName] = useState<string>('My Companion');
  const [species, setSpecies] = useState<PetSpecies>('puppy');
  const [style, setStyle] = useState<CharacterStyle>('soft_3d');
  const [personality, setPersonality] = useState<PetPersonality>('friendly');
  const [earType, setEarType] = useState<CustomPetProfile['earType']>('pointed');

  const [zoom, setZoom] = useState<number>(1.15);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(-0.04);
  const [removeBg, setRemoveBg] = useState<boolean>(true);
  const [tolerance, setTolerance] = useState<number>(48);

  const [cutoutDataUrl, setCutoutDataUrl] = useState<string>('');
  const [spriteSheetDataUrl, setSpriteSheetDataUrl] = useState<string>('');
  const [rigColors, setRigColors] = useState<CustomPetRigColors>(DEFAULT_RIG_COLORS);
  const [previewAnim, setPreviewAnim] = useState<PetAnimationState>('idle');
  const [processing, setProcessing] = useState<boolean>(false);
  const [aiStatus, setAiStatus] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!rawImageUrl) return;
    let cancelled = false;

    const timer = setTimeout(async () => {
      setProcessing(true);
      try {
        const result = await processPetPhotoCutout(rawImageUrl, {
          zoom,
          offsetX,
          offsetY,
          removeBackground: removeBg,
          tolerance,
        });
        if (cancelled) return;
        setCutoutDataUrl(result.cutoutDataUrl);
        setRigColors(result.extractedColors);
        const sheet = await buildArticulatedSpriteSheet(
          result.cutoutDataUrl,
          result.extractedColors
        );
        if (cancelled) return;
        setSpriteSheetDataUrl(sheet);
      } catch (err) {
        if (!cancelled) {
          setFileError(
            err instanceof Error ? err.message : 'Unable to process image.'
          );
        }
      } finally {
        if (!cancelled) {
          setProcessing(false);
        }
      }
    }, 60);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [rawImageUrl, zoom, offsetX, offsetY, removeBg, tolerance]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    setSavedNotice(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validatePetImageFile(file);
    if (!validation.valid) {
      setFileError(validation.error ?? 'Invalid image file.');
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setRawImageUrl(dataUrl);
      const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 20);
      if (cleanName) setPetName(cleanName);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : 'Failed to read file.');
    }
  };

  const handleOptionalAIAnalysis = async () => {
    if (!settings.aiImageConsent || !analyzePetPhoto || !cutoutDataUrl) return;
    setAiStatus('Analyzing pet features with Gemini AI...');
    try {
      const res = await analyzePetPhoto({
        imageDataUrl: cutoutDataUrl,
        petName,
        style,
      });
      if (res.error) {
        setAiStatus(res.error);
        return;
      }
      setSpecies(res.species);
      setPersonality(res.personality);
      setEarType(res.earType);
      setRigColors(res.rigColors);
      const sheet = await buildArticulatedSpriteSheet(cutoutDataUrl, res.rigColors);
      setSpriteSheetDataUrl(sheet);
      setAiStatus(`Gemini tailored ${petName} as a ${res.personality} ${res.species}.`);
    } catch (err) {
      setAiStatus(err instanceof Error ? err.message : 'AI analysis failed.');
    }
  };

  const handleSaveAndActivate = async (activateNow: boolean) => {
    if (!cutoutDataUrl) return;
    const newPet: CustomPetProfile = {
      id: `custom_${Date.now()}`,
      name: petName.trim() || 'My Pet',
      species,
      style,
      personality,
      palette: 'classic',
      accessory: 'none',
      cutoutDataUrl,
      sourcePreviewUrl: rawImageUrl,
      spriteSheetDataUrl,
      rigColors,
      earType,
      createdAt: new Date().toISOString(),
      isBuiltin: false,
      tagline: `Custom ${style.replace('_', ' ')} companion`,
    };
    await onSaveCustomPet(newPet, activateNow);
    setSavedNotice(
      activateNow
        ? `${newPet.name} saved to My Pets and activated on your desktop!`
        : `${newPet.name} saved to your My Pets library.`
    );
    if (activateNow) {
      onActivateComplete();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Make My Pet Alive · 9-Step Animation Pipeline
          </p>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
            Turn Any Pet Photo Into an Animated Desktop Rig
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Upload a PNG, JPG, JPEG, or WEBP photo. PawMate crops your pet locally, strips the background into a clean transparent cutout, builds an articulated 14-state animation rig + sprite sheet, and saves it privately on your machine.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 shrink-0">
          <Lock className="h-4 w-4 text-emerald-600" />
          <span>Photos stay local unless AI consent is enabled</span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Upload, Crop & Background Cutout Controls */}
        <section className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              1. Upload, Crop & Background Cutout
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Max 8 MB · PNG/JPG/WEBP
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Pet Photo</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {fileError && (
            <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300">
              {fileError}
            </div>
          )}

          {/* Side-by-side Original vs Clean Transparent Cutout */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Original Source
              </p>
              <div className="aspect-square rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
                {rawImageUrl ? (
                  <img
                    src={rawImageUrl}
                    alt="Uploaded pet source"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImagePlus className="h-8 w-8 text-slate-400" />
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Transparent Cutout {processing ? '(Processing...)' : ''}
              </p>
              <div
                className="aspect-square rounded-lg overflow-hidden flex items-center justify-center border border-slate-200 dark:border-slate-800"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, rgba(148,163,184,0.18) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,0.18) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.18) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.18) 75%)',
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                }}
              >
                {cutoutDataUrl ? (
                  <img
                    src={cutoutDataUrl}
                    alt="Transparent pet cutout"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 px-3 text-center">
                    Upload a photo to preview cutout
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Crop & Transparency Sliders */}
          <div className="space-y-3 pt-1">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Crop Zoom</span>
                <span className="font-mono tabular-nums">{zoom.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={1}
                max={2.4}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-300">Pan X</span>
                  <span className="font-mono tabular-nums">{offsetX.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={-0.35}
                  max={0.35}
                  step={0.02}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-300">Pan Y</span>
                  <span className="font-mono tabular-nums">{offsetY.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={-0.35}
                  max={0.35}
                  step={0.02}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                  Automatic Background Transparency
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tolerance: {tolerance}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={18}
                  max={88}
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  disabled={!removeBg}
                  className="w-24 accent-blue-600"
                />
                <button
                  type="button"
                  onClick={() => setRemoveBg(!removeBg)}
                  className={`px-3 py-1 text-xs font-medium rounded-lg border ${
                    removeBg
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {removeBg ? 'On' : 'Off'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Style, Rig Config, 14-Animation Preview & Save */}
        <section className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              2. Rig Style, 14-State Animation Preview & Save
            </h3>

            {/* Live Articulated Pet Preview */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4 flex flex-col items-center justify-center">
              <PetCharacter
                species={species}
                style={style}
                palette="classic"
                accessory="none"
                animation={previewAnim}
                size={132}
                cutoutDataUrl={cutoutDataUrl || undefined}
                rigColors={rigColors}
                earType={earType}
                onClick={() => setPreviewAnim('happy')}
              />
              <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-200">
                {petName || 'My Pet'} · {ANIMATION_LABELS[previewAnim]}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {getAnimationMetadata(previewAnim).description}
              </p>
            </div>

            {/* 14 Required Animation State Selector */}
            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                Preview Generated Rig Animations (14 States)
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                {CUSTOM_ANIMATION_STATES.map((anim) => (
                  <button
                    key={anim}
                    type="button"
                    onClick={() => setPreviewAnim(anim)}
                    className={`px-2 py-1.5 text-[11px] font-medium rounded-md border truncate transition-colors ${
                      previewAnim === anim
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {ANIMATION_LABELS[anim]}
                  </button>
                ))}
              </div>
            </div>

            {/* Name, Ear Shape, Personality, Style */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Pet Name
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Articulated Ear Rig
                </label>
                <select
                  value={earType}
                  onChange={(e) =>
                    setEarType(e.target.value as CustomPetProfile['earType'])
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="pointed">Pointed (Cat / Shiba / Fox)</option>
                  <option value="floppy">Floppy (Rabbit / Spaniel)</option>
                  <option value="round">Round (Bear / Panda / Hamster)</option>
                  <option value="tufted">Tufted (Owl / Squirrel)</option>
                  <option value="horns">Crest / Horns (Dragon / Dino)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Visual Style
                </label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value as CharacterStyle)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100"
                >
                  {CHARACTER_STYLES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Behaviour Personality
                </label>
                <select
                  value={personality}
                  onChange={(e) => setPersonality(e.target.value as PetPersonality)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100"
                >
                  {PET_PERSONALITIES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Optional Explicit Consent Gemini Feature */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                    Optional AI Coat & Trait Auto-Matching
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Requires explicit consent before sending the cutout to Gemini AI
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ aiImageConsent: !settings.aiImageConsent })
                  }
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                    settings.aiImageConsent
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {settings.aiImageConsent ? 'Consent Granted' : 'Private Only'}
                </button>
              </div>

              {settings.aiImageConsent && analyzePetPhoto && (
                <button
                  type="button"
                  onClick={handleOptionalAIAnalysis}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Analyze Pet Traits with Gemini
                </button>
              )}
              {aiStatus && (
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  {aiStatus}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            {savedNotice && (
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" />
                {savedNotice}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={!cutoutDataUrl || processing}
                onClick={() => handleSaveAndActivate(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                Save & Activate on Desktop
              </button>
              <button
                type="button"
                disabled={!cutoutDataUrl || processing}
                onClick={() => handleSaveAndActivate(false)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <Layers className="h-4 w-4" />
                Save to My Pets
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Generated 14-Frame Transparent Sprite Sheet Strip */}
      {spriteSheetDataUrl && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Generated 14-State Transparent Sprite Sheet
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Consistent articulated pose frames generated locally from your cropped pet cutout
              </p>
            </div>
            <a
              href={spriteSheetDataUrl}
              download={`${(petName || 'pawmate-pet').toLowerCase().replace(/\s+/g, '-')}-spritesheet.png`}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Export Sprite Sheet PNG
            </a>
          </div>
          <div
            className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 overflow-x-auto"
            style={{
              backgroundImage:
                'linear-gradient(45deg, rgba(148,163,184,0.12) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,0.12) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.12) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.12) 75%)',
              backgroundSize: '16px 16px',
            }}
          >
            <img
              src={spriteSheetDataUrl}
              alt="Generated 14-frame pet sprite sheet"
              referrerPolicy="no-referrer"
              className="max-w-full h-auto mx-auto"
            />
          </div>
        </section>
      )}
    </div>
  );
}
