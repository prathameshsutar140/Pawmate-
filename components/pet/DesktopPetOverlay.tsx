'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Anchor, EyeOff, Hand, Pause, Play, X } from 'lucide-react';
import { PetCharacter } from './PetCharacter';
import { stepCursorFollow } from '@/services/petPositioning';
import { formatCountdown } from '@/services/timerEngine';
import type {
  MonitorDisplay,
  PawMateSettings,
  PersistedTimerState,
  PetAnimationState,
  PetCoordinates,
} from '@/types/pawmate';

interface DesktopPetOverlayProps {
  settings: PawMateSettings;
  timer: PersistedTimerState;
  animation: PetAnimationState;
  facing: 'left' | 'right';
  setFacing: (f: 'left' | 'right') => void;
  display: MonitorDisplay;
  petPosition: PetCoordinates;
  speechBubble: string | null;
  onMove: (coords: PetCoordinates) => void;
  onSnapTaskbar: () => void;
  onPetClick: () => void;
  onToggleTimer: () => void;
  onDismissBubble: () => void;
  onHidePet: () => void;
}

export function DesktopPetOverlay({
  settings,
  timer,
  animation,
  facing,
  setFacing,
  display,
  petPosition,
  speechBubble,
  onMove,
  onSnapTaskbar,
  onPetClick,
  onToggleTimer,
  onDismissBubble,
  onHidePet,
}: DesktopPetOverlayProps) {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [cursorFollowingActive, setCursorFollowingActive] = useState(false);
  const dragOffset = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const didDrag = useRef(false);
  const cursorRef = useRef<PetCoordinates>({ x: petPosition.x, y: petPosition.y });
  const posRef = useRef<PetCoordinates>(petPosition);

  useEffect(() => {
    posRef.current = petPosition;
  }, [petPosition]);

  // Smooth cursor-following loop when followCursor is enabled
  useEffect(() => {
    if (!settings.followCursor || !settings.petVisible || dragging) {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      cursorRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const petSize = Math.round(112 * settings.petScale);
    const interval = setInterval(() => {
      const step = stepCursorFollow(
        posRef.current,
        cursorRef.current,
        petSize,
        petSize,
        display,
        7
      );
      setFacing(step.facing);
      if (step.moved) {
        setCursorFollowingActive(true);
        onMove(step.next);
      } else {
        setCursorFollowingActive(false);
      }
    }, 36);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(interval);
    };
  }, [
    settings.followCursor,
    settings.petVisible,
    settings.petScale,
    dragging,
    display,
    onMove,
    setFacing,
  ]);

  if (!settings.petVisible) return null;

  const petSize = Math.round(112 * settings.petScale);
  const effectiveAnimation: PetAnimationState =
    settings.followCursor &&
    settings.petVisible &&
    !dragging &&
    cursorFollowingActive &&
    animation === 'idle'
      ? 'walking'
      : animation;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (settings.clickThrough) return;
    if ((e.target as HTMLElement).closest('button[data-pet-action="true"]')) {
      return;
    }
    setDragging(true);
    didDrag.current = false;
    dragOffset.current = {
      x: e.clientX - petPosition.x,
      y: e.clientY - petPosition.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const nextX = e.clientX - dragOffset.current.x;
    const nextY = e.clientY - dragOffset.current.y;
    if (
      Math.abs(nextX - petPosition.x) > 3 ||
      Math.abs(nextY - petPosition.y) > 3
    ) {
      didDrag.current = true;
    }
    const maxX = Math.max(0, window.innerWidth - petSize);
    const maxY = Math.max(0, window.innerHeight - petSize);
    onMove({
      x: Math.round(Math.min(maxX, Math.max(0, nextX))),
      y: Math.round(Math.min(maxY, Math.max(0, nextY))),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture was already released
    }
  };

  return (
    <div
      style={{
        transform: `translate3d(${petPosition.x}px, ${petPosition.y}px, 0)`,
        width: petSize,
        zIndex: settings.alwaysOnTop ? 50 : 20,
      }}
      className={`fixed top-0 left-0 select-none transition-opacity duration-200 ${
        settings.clickThrough ? 'pointer-events-none opacity-80' : 'pointer-events-auto'
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Gentle Speech / Break Reminder Bubble */}
      {speechBubble && (
        <div className="absolute bottom-full right-0 mb-2 w-60 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 p-3 shadow-lg backdrop-blur-md">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {speechBubble}
            </p>
            <button
              type="button"
              data-pet-action="true"
              onClick={onDismissBubble}
              aria-label="Dismiss reminder"
              className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Hover Quick Control Bar */}
      {hovered && !settings.clickThrough && !dragging && (
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 px-1.5 py-1 shadow-md backdrop-blur-sm">
          <button
            type="button"
            data-pet-action="true"
            onClick={onToggleTimer}
            title={timer.status === 'running' ? 'Pause Timer' : 'Start Timer'}
            aria-label={timer.status === 'running' ? 'Pause Timer' : 'Start Timer'}
            className="rounded p-1 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {timer.status === 'running' ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            data-pet-action="true"
            onClick={onPetClick}
            title={`Pet ${settings.petName}`}
            aria-label={`Pet ${settings.petName}`}
            className="rounded p-1 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Hand className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-pet-action="true"
            onClick={onSnapTaskbar}
            title="Snap to Taskbar"
            aria-label="Snap to Taskbar"
            className="rounded p-1 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Anchor className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-pet-action="true"
            onClick={onHidePet}
            title="Hide Pet"
            aria-label="Hide Pet"
            className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <EyeOff className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Character Sprite */}
      <div className={dragging ? 'cursor-grabbing' : 'cursor-grab'}>
        <PetCharacter
          species={settings.petSpecies}
          palette={settings.petPalette}
          accessory={settings.petAccessory}
          animation={effectiveAnimation}
          facing={facing}
          size={petSize}
          onClick={() => {
            if (!didDrag.current) {
              onPetClick();
            }
          }}
          ariaLabel={`${settings.petName} desktop companion`}
        />
      </div>

      {/* Subtle Floating Timer Readout below pet */}
      <div className="mt-0.5 flex items-center justify-center gap-1.5 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 bg-white/85 dark:bg-slate-900/85 border border-slate-200/80 dark:border-slate-700/80 rounded-md px-2 py-0.5 shadow-sm backdrop-blur-sm">
        <span>{timer.phase === 'work' ? 'Focus' : 'Break'}</span>
        <span aria-hidden="true">·</span>
        <span>{formatCountdown(timer.remainingSeconds)}</span>
      </div>
    </div>
  );
}
