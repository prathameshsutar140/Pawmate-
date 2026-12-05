'use client';

import React, { useEffect, useId, useState } from 'react';
import {
  getAnimationClass,
  getSpeciesColors,
  SPECIES_INFO,
} from '@/animations/petSprites';
import type {
  CharacterStyle,
  CustomPetRigColors,
  PetAccessory,
  PetAnimationState,
  PetPalette,
  PetSpecies,
} from '@/types/pawmate';

interface PetCharacterProps {
  species: PetSpecies;
  style?: CharacterStyle;
  palette: PetPalette;
  accessory: PetAccessory;
  animation: PetAnimationState;
  facing?: 'left' | 'right';
  size?: number;
  eyeOffsetX?: number;
  eyeOffsetY?: number;
  headTiltDeg?: number;
  cutoutDataUrl?: string;
  rigColors?: CustomPetRigColors;
  earType?: 'pointed' | 'floppy' | 'round' | 'tufted' | 'horns';
  onClick?: () => void;
  onDoubleClick?: () => void;
  ariaLabel?: string;
}

export function PetCharacter({
  species,
  style = 'cute_cartoon',
  palette,
  accessory,
  animation,
  facing = 'right',
  size = 112,
  eyeOffsetX = 0,
  eyeOffsetY = 0,
  headTiltDeg = 0,
  cutoutDataUrl,
  rigColors,
  earType,
  onClick,
  onDoubleClick,
  ariaLabel = 'PawMate desktop pet',
}: PetCharacterProps) {
  const [isBlinking, setIsBlinking] = useState(false);
  const clipId = useId();
  const colors = getSpeciesColors(species, palette, rigColors);
  const resolvedEarType = earType ?? SPECIES_INFO[species]?.earType ?? 'pointed';

  useEffect(() => {
    if (animation === 'sleeping' || animation === 'surprised') {
      return;
    }
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    }, 3600);
    return () => clearInterval(interval);
  }, [animation]);

  const animClass = getAnimationClass(animation);
  const isSleeping = animation === 'sleeping';
  const isSurprised = animation === 'surprised';
  const isHappy = animation === 'happy' || animation === 'dancing';
  const isWorking = animation === 'working';
  const isWalking =
    animation === 'walking' ||
    animation === 'walking_left' ||
    animation === 'walking_right' ||
    animation === 'running';
  const isBegging = animation === 'begging';
  const isPlaying = animation === 'playing';

  const effectiveFacing =
    animation === 'walking_left'
      ? 'left'
      : animation === 'walking_right'
        ? 'right'
        : facing;

  const isPixelStyle = style === 'pixel_art';
  const isKawaii = style === 'kawaii';
  const isFantasy = style === 'fantasy' || species === 'dragon';
  const isBird = species === 'duck' || species === 'owl' || species === 'penguin';
  const isShelled = species === 'turtle';

  const innerContent = (
    <>
      <div
        className={`w-full h-full flex items-center justify-center transition-transform duration-150 ${animClass}`}
        style={{
          transform: `${effectiveFacing === 'left' ? 'scaleX(-1)' : 'scaleX(1)'} rotate(${
            effectiveFacing === 'left' ? -headTiltDeg * 0.4 : headTiltDeg * 0.4
          }deg)`,
          imageRendering: isPixelStyle ? 'pixelated' : 'auto',
        }}
      >
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full drop-shadow-[0_6px_10px_rgba(15,23,42,0.18)]"
          role="img"
          aria-hidden="true"
        >
          {/* Ground contact shadow */}
          <ellipse
            cx="60"
            cy="107"
            rx={animation === 'jumping' || isSurprised ? 19 : 29}
            ry="5"
            fill="rgba(15, 23, 42, 0.16)"
          />

          {/* Wings for birds & dragon */}
          {(isBird || species === 'dragon') && (
            <g>
              <ellipse
                cx="31"
                cy={isBegging || animation === 'jumping' ? 70 : 78}
                rx="9"
                ry="14"
                transform={
                  isBegging || animation === 'jumping'
                    ? 'rotate(36 31 70)'
                    : 'rotate(16 31 78)'
                }
                fill={colors.secondary}
                stroke="#0F172A"
                strokeOpacity="0.25"
                strokeWidth="1.8"
              />
              <ellipse
                cx="89"
                cy={isBegging || animation === 'jumping' ? 70 : 78}
                rx="9"
                ry="14"
                transform={
                  isBegging || animation === 'jumping'
                    ? 'rotate(-36 89 70)'
                    : 'rotate(-16 89 78)'
                }
                fill={colors.secondary}
                stroke="#0F172A"
                strokeOpacity="0.25"
                strokeWidth="1.8"
              />
            </g>
          )}

          {/* Tail */}
          {!isBird && !isShelled && (
            <g className="animate-pawmate-tail">
              {species === 'squirrel' || species === 'fox' ? (
                <path
                  d="M 80 90 Q 112 78 106 49 Q 94 42 86 58 Q 80 74 76 86 Z"
                  fill={colors.primary}
                  stroke={colors.secondary}
                  strokeWidth="2.4"
                />
              ) : species === 'rabbit' || species === 'bunny' || species === 'hamster' ? (
                <circle
                  cx="87"
                  cy="89"
                  r="7.5"
                  fill={colors.belly}
                  stroke={colors.secondary}
                  strokeWidth="2.2"
                />
              ) : species === 'dinosaur' || species === 'dragon' ? (
                <path
                  d="M 78 88 L 108 79 L 98 94 Z"
                  fill={colors.primary}
                  stroke={colors.secondary}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              ) : (
                <path
                  d="M 82 89 Q 105 78 100 57 Q 92 54 85 67"
                  fill={colors.primary}
                  stroke={colors.secondary}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              )}
            </g>
          )}

          {/* Turtle Shell */}
          {isShelled && (
            <g>
              <ellipse
                cx="62"
                cy="82"
                rx="28"
                ry="20"
                fill="#059669"
                stroke="#064E3B"
                strokeWidth="2.5"
              />
              <path d="M 46 74 L 62 68 L 78 74 L 74 88 L 50 88 Z" fill="#10B981" opacity="0.6" />
            </g>
          )}

          {/* Body */}
          <ellipse
            cx="60"
            cy={isSleeping ? 87 : 83}
            rx={isSleeping ? 29 : 24}
            ry={isSleeping ? 17 : 21}
            fill={colors.primary}
            stroke={colors.secondary}
            strokeWidth={isPixelStyle ? '3' : '2.4'}
          />

          {/* Belly */}
          <ellipse
            cx="60"
            cy={isSleeping ? 90 : 86}
            rx={isSleeping ? 17 : 15}
            ry={isSleeping ? 10 : 14}
            fill={colors.belly}
          />

          {/* Head + Ears Group (tilts toward cursor) */}
          <g
            style={{
              transformOrigin: '60px 58px',
              transform: `rotate(${headTiltDeg * 0.55}deg)`,
            }}
          >
            {/* Ears */}
            {!isBird && !isShelled && (
              <>
                {resolvedEarType === 'floppy' ? (
                  <>
                    <ellipse
                      cx="34"
                      cy={isSurprised ? 32 : 45}
                      rx="8"
                      ry="19"
                      transform={isSurprised ? 'rotate(-8 34 32)' : 'rotate(-24 34 45)'}
                      fill={colors.primary}
                      stroke={colors.secondary}
                      strokeWidth="2.4"
                    />
                    <ellipse
                      cx="34"
                      cy={isSurprised ? 32 : 46}
                      rx="4"
                      ry="12"
                      transform={isSurprised ? 'rotate(-8 34 32)' : 'rotate(-24 34 46)'}
                      fill={colors.earInner}
                    />
                    <ellipse
                      cx="86"
                      cy={isSurprised ? 32 : 45}
                      rx="8"
                      ry="19"
                      transform={isSurprised ? 'rotate(8 86 32)' : 'rotate(24 86 45)'}
                      fill={colors.primary}
                      stroke={colors.secondary}
                      strokeWidth="2.4"
                    />
                    <ellipse
                      cx="86"
                      cy={isSurprised ? 32 : 46}
                      rx="4"
                      ry="12"
                      transform={isSurprised ? 'rotate(8 86 32)' : 'rotate(24 86 46)'}
                      fill={colors.earInner}
                    />
                  </>
                ) : resolvedEarType === 'round' ? (
                  <>
                    <circle cx="37" cy="31" r="10" fill={species === 'panda' ? '#1E293B' : colors.primary} stroke={colors.secondary} strokeWidth="2.4" />
                    <circle cx="37" cy="31" r="5" fill={colors.earInner} />
                    <circle cx="83" cy="31" r="10" fill={species === 'panda' ? '#1E293B' : colors.primary} stroke={colors.secondary} strokeWidth="2.4" />
                    <circle cx="83" cy="31" r="5" fill={colors.earInner} />
                  </>
                ) : resolvedEarType === 'horns' ? (
                  <>
                    <polygon points="37,38 30,18 47,30" fill="#FBBF24" stroke={colors.secondary} strokeWidth="2.2" strokeLinejoin="round" />
                    <polygon points="83,38 90,18 73,30" fill="#FBBF24" stroke={colors.secondary} strokeWidth="2.2" strokeLinejoin="round" />
                  </>
                ) : (
                  <>
                    <polygon
                      points="32,45 36,19 52,36"
                      fill={colors.primary}
                      stroke={colors.secondary}
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />
                    <polygon points="36,41 38,25 48,36" fill={colors.earInner} />
                    <polygon
                      points="88,45 84,19 68,36"
                      fill={colors.primary}
                      stroke={colors.secondary}
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />
                    <polygon points="84,41 82,25 72,36" fill={colors.earInner} />
                  </>
                )}
              </>
            )}

            {/* Custom Photo Cutout Head OR Illustrated Vector Head */}
            {cutoutDataUrl ? (
              <g>
                <defs>
                  <clipPath id={clipId}>
                    <circle cx="60" cy={isSleeping ? 63 : 52} r="27" />
                  </clipPath>
                </defs>
                <circle
                  cx="60"
                  cy={isSleeping ? 63 : 52}
                  r="28"
                  fill={colors.belly}
                  stroke={colors.secondary}
                  strokeWidth="2.5"
                />
                <image
                  href={cutoutDataUrl}
                  x="31"
                  y={isSleeping ? 34 : 23}
                  width="58"
                  height="58"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath={`url(#${clipId})`}
                />
                {/* Subtle animated eye-tracking overlay sparkles for custom photo pet */}
                {isHappy && (
                  <>
                    <circle cx="43" cy="36" r="2.2" fill="#F59E0B" />
                    <circle cx="77" cy="36" r="2.2" fill="#F59E0B" />
                  </>
                )}
              </g>
            ) : (
              <>
                <ellipse
                  cx="60"
                  cy={isSleeping ? 64 : 53}
                  rx="27.5"
                  ry="23.5"
                  fill={colors.primary}
                  stroke={colors.secondary}
                  strokeWidth={isPixelStyle ? '3' : '2.4'}
                />

                {/* Species Markings */}
                {species === 'panda' && (
                  <>
                    <ellipse cx="47" cy="52" rx="7.5" ry="6.5" fill="#1E293B" />
                    <ellipse cx="73" cy="52" rx="7.5" ry="6.5" fill="#1E293B" />
                  </>
                )}
                {(species === 'dog' || species === 'puppy' || species === 'shiba' || species === 'fox') && (
                  <path
                    d="M 35 55 Q 45 48 60 54 Q 75 48 85 55 Q 84 74 60 76 Q 36 74 35 55 Z"
                    fill={colors.belly}
                  />
                )}
                {species === 'penguin' && (
                  <path
                    d="M 39 54 Q 49 44 60 52 Q 71 44 81 54 Q 80 73 60 75 Q 40 73 39 54 Z"
                    fill={colors.belly}
                  />
                )}
                {species === 'hamster' && (
                  <>
                    <circle cx="41" cy="60" r="7" fill={colors.belly} />
                    <circle cx="79" cy="60" r="7" fill={colors.belly} />
                  </>
                )}

                {/* Cheeks */}
                <ellipse
                  cx="40"
                  cy={isSleeping ? 69 : 59}
                  rx={isKawaii ? '5.5' : '4.5'}
                  ry="2.8"
                  fill={colors.cheek}
                  opacity={isKawaii ? '0.85' : '0.68'}
                />
                <ellipse
                  cx="80"
                  cy={isSleeping ? 69 : 59}
                  rx={isKawaii ? '5.5' : '4.5'}
                  ry="2.8"
                  fill={colors.cheek}
                  opacity={isKawaii ? '0.85' : '0.68'}
                />

                {/* Eyes with live Cursor Gaze Tracking */}
                {isSleeping || isBlinking ? (
                  <>
                    <path
                      d={isSleeping ? 'M 43 62 Q 48 66 53 62' : 'M 43 52 Q 48 56 53 52'}
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d={isSleeping ? 'M 67 62 Q 72 66 77 62' : 'M 67 52 Q 72 56 77 52'}
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </>
                ) : isHappy ? (
                  <>
                    <path d="M 43 54 Q 48 47 53 54" fill="none" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
                    <path d="M 67 54 Q 72 47 77 54" fill="none" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
                  </>
                ) : isSurprised ? (
                  <>
                    <circle cx="48" cy="51" r="5.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
                    <circle cx={48 + eyeOffsetX * 0.5} cy={51 + eyeOffsetY * 0.5} r="2.2" fill="#0F172A" />
                    <circle cx="72" cy="51" r="5.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
                    <circle cx={72 + eyeOffsetX * 0.5} cy={51 + eyeOffsetY * 0.5} r="2.2" fill="#0F172A" />
                  </>
                ) : (
                  <>
                    <circle cx="48" cy="52" r={isKawaii ? '4.8' : '4.2'} fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
                    <circle cx={48 + eyeOffsetX} cy={52 + eyeOffsetY} r={isKawaii ? '3.1' : '2.8'} fill="#0F172A" />
                    <circle cx={49.1 + eyeOffsetX} cy={50.6 + eyeOffsetY} r="1.1" fill="#FFFFFF" />
                    <circle cx="72" cy="52" r={isKawaii ? '4.8' : '4.2'} fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
                    <circle cx={72 + eyeOffsetX} cy={52 + eyeOffsetY} r={isKawaii ? '3.1' : '2.8'} fill="#0F172A" />
                    <circle cx={73.1 + eyeOffsetX} cy={50.6 + eyeOffsetY} r="1.1" fill="#FFFFFF" />
                  </>
                )}

                {/* Beak or Nose & Mouth */}
                {isBird ? (
                  <polygon
                    points="55,58 65,58 60,65"
                    fill="#F59E0B"
                    stroke="#B45309"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                ) : (
                  <>
                    <ellipse cx="60" cy={isSleeping ? 69 : 59} rx="3.2" ry="2.2" fill={colors.nose} />
                    <path
                      d={isHappy ? 'M 54 63 Q 60 69 66 63' : 'M 56 63 Q 60 66 64 63'}
                      fill="none"
                      stroke={colors.nose}
                      strokeWidth="2.1"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </>
            )}

            {/* Accessories */}
            {accessory === 'glasses' && (
              <g stroke="#1E293B" strokeWidth="2" fill="rgba(255,255,255,0.2)">
                <rect x="40" y={isSleeping ? 56 : 46} width="16" height="11" rx="4" />
                <rect x="64" y={isSleeping ? 56 : 46} width="16" height="11" rx="4" />
                <line x1="56" y1={isSleeping ? 61 : 51} x2="64" y2={isSleeping ? 61 : 51} />
              </g>
            )}
            {accessory === 'scarf' && (
              <g>
                <path d="M 38 72 Q 60 79 82 72 Q 82 80 60 83 Q 38 80 38 72 Z" fill="#2563EB" stroke="#1E40AF" strokeWidth="1.5" />
                <rect x="66" y="75" width="9" height="14" rx="3" fill="#3B82F6" stroke="#1E40AF" strokeWidth="1.5" />
              </g>
            )}
            {accessory === 'collar' && (
              <g>
                <path d="M 41 72 Q 60 78 79 72 Q 79 77 60 80 Q 41 77 41 72 Z" fill="#F43F5E" />
                <circle cx="60" cy="79" r="3.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1" />
              </g>
            )}
            {accessory === 'headphones' && (
              <g>
                <path d="M 32 50 Q 32 23 60 23 Q 88 23 88 50" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
                <rect x="27" y="44" width="8" height="16" rx="4" fill="#2563EB" stroke="#0F172A" strokeWidth="1.6" />
                <rect x="85" y="44" width="8" height="16" rx="4" fill="#2563EB" stroke="#0F172A" strokeWidth="1.6" />
              </g>
            )}
            {accessory === 'sprout' && (
              <g>
                <path d="M 60 29 Q 60 20 63 16" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <ellipse cx="67" cy="16" rx="6" ry="3.5" transform="rotate(-20 67 16)" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
                <ellipse cx="55" cy="18" rx="5" ry="3" transform="rotate(22 55 18)" fill="#4ADE80" stroke="#15803D" strokeWidth="1.5" />
              </g>
            )}
            {(accessory === 'crown' || isFantasy) && (
              <polygon
                points="48,30 52,18 60,25 68,18 72,30"
                fill="#FBBF24"
                stroke="#B45309"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            )}
          </g>

          {/* Paws */}
          <g className={isWalking || isWorking || isBegging || isPlaying ? 'animate-pawmate-paw' : ''}>
            <ellipse
              cx="46"
              cy={isBegging ? 84 : isWorking ? 92 : 99}
              rx="6.5"
              ry="5"
              fill={colors.belly}
              stroke={colors.secondary}
              strokeWidth="2"
            />
            <ellipse
              cx="74"
              cy={isBegging ? 84 : isWorking ? 92 : 99}
              rx="6.5"
              ry="5"
              fill={colors.belly}
              stroke={colors.secondary}
              strokeWidth="2"
            />
          </g>

          {/* Playing toy prop */}
          {isPlaying && (
            <circle cx="95" cy="96" r="7" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.8" />
          )}

          {/* Working Laptop Prop */}
          {isWorking && (
            <g>
              <polygon points="42,93 78,93 82,102 38,102" fill="#CBD5E1" stroke="#334155" strokeWidth="1.8" />
              <rect x="44" y="77" width="32" height="16" rx="2.5" fill="#1E293B" stroke="#475569" strokeWidth="1.8" />
              <rect x="47" y="80" width="26" height="10" rx="1" fill="#38BDF8" opacity="0.35" />
            </g>
          )}
        </svg>
      </div>

      {/* Sleeping Z glyph */}
      {isSleeping && (
        <span
          className="animate-pawmate-z pointer-events-none absolute -top-1 right-2 font-display font-bold text-xs text-blue-600 dark:text-blue-400"
          aria-hidden="true"
        >
          zZ
        </span>
      )}
    </>
  );

  if (!onClick && !onDoubleClick) {
    return (
      <div
        style={{ width: size, height: size }}
        className="relative inline-flex items-center justify-center select-none rounded-2xl"
      >
        {innerContent}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      aria-label={ariaLabel}
      style={{ width: size, height: size }}
      className="relative inline-flex items-center justify-center select-none bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-2xl"
    >
      {innerContent}
    </button>
  );
}
