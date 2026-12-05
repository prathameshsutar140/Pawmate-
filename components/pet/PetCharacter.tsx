'use client';

import React, { useEffect, useState } from 'react';
import { getAnimationClass, PET_PALETTES } from '@/animations/petSprites';
import type {
  PetAccessory,
  PetAnimationState,
  PetPalette,
  PetSpecies,
} from '@/types/pawmate';

interface PetCharacterProps {
  species: PetSpecies;
  palette: PetPalette;
  accessory: PetAccessory;
  animation: PetAnimationState;
  facing?: 'left' | 'right';
  size?: number;
  onClick?: () => void;
  ariaLabel?: string;
}

export function PetCharacter({
  species,
  palette,
  accessory,
  animation,
  facing = 'right',
  size = 112,
  onClick,
  ariaLabel = 'PawMate desktop pet',
}: PetCharacterProps) {
  const [isBlinking, setIsBlinking] = useState(false);
  const colors = PET_PALETTES[species][palette];

  useEffect(() => {
    if (animation === 'sleeping' || animation === 'surprised') {
      return;
    }
    const interval = setInterval(() => {
      setIsBlinking(true);
      const timeout = setTimeout(() => setIsBlinking(false), 160);
      return () => clearTimeout(timeout);
    }, 3800);
    return () => clearInterval(interval);
  }, [animation]);

  const animClass = getAnimationClass(animation);
  const isSleeping = animation === 'sleeping';
  const isSurprised = animation === 'surprised';
  const isHappy = animation === 'happy';
  const isWorking = animation === 'working';
  const isWalking = animation === 'walking';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      style={{ width: size, height: size }}
      className="relative inline-flex items-center justify-center select-none bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-2xl"
    >
      <div
        className={`w-full h-full flex items-center justify-center transition-transform duration-150 ${animClass}`}
        style={{
          transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)',
        }}
      >
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full drop-shadow-[0_6px_10px_rgba(15,23,42,0.16)]"
          role="img"
          aria-hidden="true"
        >
          {/* Soft ground contact shadow */}
          <ellipse
            cx="60"
            cy="106"
            rx={isHappy || isSurprised ? 22 : 29}
            ry="5.5"
            fill="rgba(15, 23, 42, 0.16)"
          />

          {/* Tail */}
          <g className="animate-pawmate-tail">
            {species === 'panda' ? (
              <g>
                <path
                  d="M 83 88 Q 106 80 103 61 Q 96 54 88 66 Q 82 78 78 86 Z"
                  fill={colors.primary}
                  stroke={colors.secondary}
                  strokeWidth="2.5"
                />
                <path d="M 90 73 Q 99 70 101 64" stroke={colors.secondary} strokeWidth="4" strokeLinecap="round" fill="none" />
              </g>
            ) : species === 'bunny' ? (
              <circle cx="88" cy="88" r="8" fill={colors.belly} stroke={colors.secondary} strokeWidth="2.2" />
            ) : species === 'cat' ? (
              <path
                d="M 82 90 Q 105 84 102 60"
                fill="none"
                stroke={colors.primary}
                strokeWidth="8"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M 82 88 Q 104 75 96 58 Q 88 56 84 68"
                fill={colors.primary}
                stroke={colors.secondary}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* Body */}
          <ellipse
            cx="60"
            cy={isSleeping ? 86 : 82}
            rx={isSleeping ? 29 : 25}
            ry={isSleeping ? 18 : 22}
            fill={colors.primary}
            stroke={colors.secondary}
            strokeWidth="2.5"
          />

          {/* Belly Patch */}
          <ellipse
            cx="60"
            cy={isSleeping ? 89 : 85}
            rx={isSleeping ? 17 : 15}
            ry={isSleeping ? 11 : 15}
            fill={colors.belly}
          />

          {/* Ears */}
          {species === 'bunny' ? (
            <>
              <ellipse
                cx="35"
                cy={isSurprised ? 32 : 44}
                rx="8"
                ry="19"
                transform={isSurprised ? 'rotate(-8 35 32)' : 'rotate(-24 35 44)'}
                fill={colors.primary}
                stroke={colors.secondary}
                strokeWidth="2.5"
              />
              <ellipse
                cx="35"
                cy={isSurprised ? 32 : 45}
                rx="4"
                ry="12"
                transform={isSurprised ? 'rotate(-8 35 32)' : 'rotate(-24 35 45)'}
                fill={colors.earInner}
              />
              <ellipse
                cx="85"
                cy={isSurprised ? 32 : 44}
                rx="8"
                ry="19"
                transform={isSurprised ? 'rotate(8 85 32)' : 'rotate(24 85 44)'}
                fill={colors.primary}
                stroke={colors.secondary}
                strokeWidth="2.5"
              />
              <ellipse
                cx="85"
                cy={isSurprised ? 32 : 45}
                rx="4"
                ry="12"
                transform={isSurprised ? 'rotate(8 85 32)' : 'rotate(24 85 45)'}
                fill={colors.earInner}
              />
            </>
          ) : species === 'panda' ? (
            <>
              <circle cx="37" cy="31" r="10" fill={colors.belly} stroke={colors.secondary} strokeWidth="2.5" />
              <circle cx="37" cy="31" r="5" fill={colors.earInner} />
              <circle cx="83" cy="31" r="10" fill={colors.belly} stroke={colors.secondary} strokeWidth="2.5" />
              <circle cx="83" cy="31" r="5" fill={colors.earInner} />
            </>
          ) : (
            <>
              <polygon
                points="32,45 36,19 52,36"
                fill={colors.primary}
                stroke={colors.secondary}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <polygon points="36,41 38,25 48,36" fill={colors.earInner} />
              <polygon
                points="88,45 84,19 68,36"
                fill={colors.primary}
                stroke={colors.secondary}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <polygon points="84,41 82,25 72,36" fill={colors.earInner} />
            </>
          )}

          {/* Head */}
          <ellipse
            cx="60"
            cy={isSleeping ? 63 : 53}
            rx="28"
            ry="24"
            fill={colors.primary}
            stroke={colors.secondary}
            strokeWidth="2.5"
          />

          {/* Facial Muzzle / Markings */}
          {species === 'shiba' && (
            <path
              d="M 35 55 Q 45 48 60 54 Q 75 48 85 55 Q 84 74 60 76 Q 36 74 35 55 Z"
              fill={colors.belly}
            />
          )}
          {species === 'cat' && (
            <path
              d="M 42 58 Q 60 50 78 58 Q 76 74 60 76 Q 44 74 42 58 Z"
              fill={colors.belly}
            />
          )}
          {species === 'panda' && (
            <>
              <ellipse cx="47" cy="52" rx="7" ry="6" fill={colors.secondary} opacity="0.85" />
              <ellipse cx="73" cy="52" rx="7" ry="6" fill={colors.secondary} opacity="0.85" />
              <ellipse cx="60" cy="63" rx="13" ry="9" fill={colors.belly} />
            </>
          )}
          {species === 'bunny' && (
            <ellipse cx="60" cy="63" rx="15" ry="10" fill={colors.belly} />
          )}

          {/* Rosy Cheeks */}
          <ellipse cx="40" cy={isSleeping ? 69 : 59} rx="4.5" ry="2.6" fill={colors.cheek} opacity="0.7" />
          <ellipse cx="80" cy={isSleeping ? 69 : 59} rx="4.5" ry="2.6" fill={colors.cheek} opacity="0.7" />

          {/* Eyes */}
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
              <path
                d="M 43 54 Q 48 47 53 54"
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M 67 54 Q 72 47 77 54"
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </>
          ) : isSurprised ? (
            <>
              <circle cx="48" cy="51" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
              <circle cx="48" cy="51" r="2.2" fill="#0F172A" />
              <circle cx="72" cy="51" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
              <circle cx="72" cy="51" r="2.2" fill="#0F172A" />
            </>
          ) : (
            <>
              <circle cx="48" cy="52" r="3.6" fill="#0F172A" />
              <circle cx="49.2" cy="50.7" r="1.2" fill="#FFFFFF" />
              <circle cx="72" cy="52" r="3.6" fill="#0F172A" />
              <circle cx="73.2" cy="50.7" r="1.2" fill="#FFFFFF" />
            </>
          )}

          {/* Nose & Mouth */}
          <ellipse
            cx="60"
            cy={isSleeping ? 69 : 59}
            rx="3.2"
            ry="2.3"
            fill={colors.nose}
          />
          {isSurprised ? (
            <circle cx="60" cy="65" r="2.6" fill="#E11D48" />
          ) : isHappy ? (
            <path
              d="M 55 63 Q 60 69 65 63"
              fill="none"
              stroke={colors.nose}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M 56 63 Q 60 66 64 63"
              fill="none"
              stroke={colors.nose}
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}

          {/* Accessories */}
          {accessory === 'glasses' && (
            <g stroke="#1E293B" strokeWidth="2" fill="rgba(255,255,255,0.22)">
              <rect x="40" y={isSleeping ? 56 : 46} width="16" height="11" rx="4" />
              <rect x="64" y={isSleeping ? 56 : 46} width="16" height="11" rx="4" />
              <line x1="56" y1={isSleeping ? 61 : 51} x2="64" y2={isSleeping ? 61 : 51} />
            </g>
          )}
          {accessory === 'scarf' && (
            <g>
              <path
                d="M 38 72 Q 60 79 82 72 Q 82 80 60 83 Q 38 80 38 72 Z"
                fill="#2563EB"
                stroke="#1E40AF"
                strokeWidth="1.5"
              />
              <rect x="66" y="75" width="9" height="14" rx="3" fill="#3B82F6" stroke="#1E40AF" strokeWidth="1.5" />
            </g>
          )}
          {accessory === 'headphones' && (
            <g>
              <path
                d="M 32 50 Q 32 23 60 23 Q 88 23 88 50"
                fill="none"
                stroke="#1E293B"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <rect x="27" y="44" width="8" height="16" rx="4" fill="#2563EB" stroke="#0F172A" strokeWidth="1.8" />
              <rect x="85" y="44" width="8" height="16" rx="4" fill="#2563EB" stroke="#0F172A" strokeWidth="1.8" />
            </g>
          )}
          {accessory === 'sprout' && (
            <g>
              <path d="M 60 29 Q 60 20 63 16" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <ellipse cx="67" cy="16" rx="6" ry="3.5" transform="rotate(-20 67 16)" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
              <ellipse cx="55" cy="18" rx="5" ry="3" transform="rotate(22 55 18)" fill="#4ADE80" stroke="#15803D" strokeWidth="1.5" />
            </g>
          )}

          {/* Paws */}
          <g className={isWalking || isWorking ? 'animate-pawmate-paw' : ''}>
            <ellipse
              cx="46"
              cy={isWorking ? 92 : 99}
              rx="6.5"
              ry="5"
              fill={colors.belly}
              stroke={colors.secondary}
              strokeWidth="2"
            />
            <ellipse
              cx="74"
              cy={isWorking ? 92 : 99}
              rx="6.5"
              ry="5"
              fill={colors.belly}
              stroke={colors.secondary}
              strokeWidth="2"
            />
          </g>

          {/* Working Laptop Prop */}
          {isWorking && (
            <g>
              <polygon
                points="42,93 78,93 82,102 38,102"
                fill="#CBD5E1"
                stroke="#334155"
                strokeWidth="1.8"
              />
              <rect
                x="44"
                y="77"
                width="32"
                height="16"
                rx="2.5"
                fill="#1E293B"
                stroke="#475569"
                strokeWidth="1.8"
              />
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
    </button>
  );
}
