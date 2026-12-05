import React, { useEffect, useState } from 'react';
import { PetCharacter } from '../components/pet/PetCharacter';
import { getDesktopBridge } from '../services/desktopBridge';
import { DEFAULT_SETTINGS } from '../services/timerEngine';
import type {
  PawMateSettings,
  PetAnimationState,
} from '../types/pawmate';

export function PetWindowApp() {
  const bridge = getDesktopBridge();
  const [settings, setSettings] = useState<PawMateSettings>(DEFAULT_SETTINGS);
  const [animation, setAnimation] = useState<PetAnimationState>('idle');
  const [facing, setFacing] = useState<'left' | 'right'>('right');

  useEffect(() => {
    bridge.getSettings().then(setSettings);
    const unsub = bridge.onPetStateSync?.((sync) => {
      setAnimation(sync.animation);
      setFacing(sync.facing);
    });
    return () => {
      unsub?.();
    };
  }, [bridge]);

  const handleClick = () => {
    setAnimation('happy');
    setTimeout(() => setAnimation('idle'), 1400);
  };

  return (
    <div
      className="w-screen h-screen bg-transparent flex items-center justify-center overflow-hidden select-none"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <div style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        <PetCharacter
          species={settings.petSpecies}
          palette={settings.petPalette}
          accessory={settings.petAccessory}
          animation={animation}
          facing={facing}
          size={Math.round(112 * settings.petScale)}
          onClick={handleClick}
          ariaLabel={`${settings.petName} transparent desktop pet`}
        />
      </div>
    </div>
  );
}
