import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PetCharacter } from '../components/pet/PetCharacter';
import { computeCursorGaze } from '../pet-engine/cursorTracker';
import { getDesktopBridge } from '../services/desktopBridge';
import { DEFAULT_SETTINGS } from '../services/timerEngine';
import type {
  CustomPetProfile,
  PawMateSettings,
  PetAnimationState,
} from '../types/pawmate';

export function PetWindowApp() {
  const bridge = getDesktopBridge();
  const [settings, setSettings] = useState<PawMateSettings>(DEFAULT_SETTINGS);
  const [customPets, setCustomPets] = useState<CustomPetProfile[]>([]);
  const [animation, setAnimation] = useState<PetAnimationState>('idle');
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [gaze, setGaze] = useState({ eyeOffsetX: 0, eyeOffsetY: 0, headTiltDeg: 0 });
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    bridge.getSettings().then(setSettings);
    bridge.getCustomPets().then(setCustomPets);

    const unsubSync = bridge.onPetStateSync?.((sync) => {
      setAnimation(sync.animation);
      setFacing(sync.facing);
    });
    const unsubSettings = bridge.onSettingsUpdated?.((next) => {
      setSettings(next);
      bridge.getCustomPets().then(setCustomPets);
    });

    return () => {
      unsubSync?.();
      unsubSettings?.();
    };
  }, [bridge]);

  const activeCustomPet = useMemo(
    () => customPets.find((p) => p.id === settings.activePetId) ?? null,
    [customPets, settings.activePetId]
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!settings.cursorTracking) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const res = computeCursorGaze(
      { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
      { x: e.clientX, y: e.clientY },
      settings.cursorSensitivity
    );
    setGaze({
      eyeOffsetX: res.eyeOffsetX,
      eyeOffsetY: res.eyeOffsetY,
      headTiltDeg: res.headTiltDeg,
    });
  };

  const handleClick = () => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    const nextAnim: PetAnimationState = clickCountRef.current >= 3 ? 'dancing' : 'happy';
    setAnimation(nextAnim);
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
      setAnimation('idle');
    }, 1800);
  };

  const handleDoubleClick = () => {
    bridge.openDashboard?.();
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setGaze({ eyeOffsetX: 0, eyeOffsetY: 0, headTiltDeg: 0 })}
      className="w-screen h-screen bg-transparent flex items-center justify-center overflow-hidden select-none"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <div style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        <PetCharacter
          species={settings.petSpecies}
          style={settings.petStyle}
          palette={settings.petPalette}
          accessory={settings.petAccessory}
          animation={animation}
          facing={facing}
          size={Math.round(112 * settings.petScale)}
          eyeOffsetX={gaze.eyeOffsetX}
          eyeOffsetY={gaze.eyeOffsetY}
          headTiltDeg={gaze.headTiltDeg}
          cutoutDataUrl={activeCustomPet?.cutoutDataUrl}
          rigColors={activeCustomPet?.rigColors}
          earType={activeCustomPet?.earType}
          onClick={handleClick}
          onDoubleClick={handleDoubleClick}
          ariaLabel={`${settings.petName} transparent desktop pet`}
        />
      </div>
    </div>
  );
}
