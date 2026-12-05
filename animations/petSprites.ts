import type {
  PetAnimationState,
  PetPalette,
  PetSpecies,
} from '../types/pawmate';

export interface SpeciesPaletteColors {
  primary: string;
  secondary: string;
  belly: string;
  earInner: string;
  nose: string;
  cheek: string;
}

export const SPECIES_INFO: Record<
  PetSpecies,
  { name: string; defaultPetName: string; role: string }
> = {
  shiba: {
    name: 'Shiba Pup',
    defaultPetName: 'Mochi',
    role: 'Loyal taskbar focus buddy',
  },
  cat: {
    name: 'Tuxedo Cat',
    defaultPetName: 'Kuro',
    role: 'Calm desk observer',
  },
  panda: {
    name: 'Red Panda',
    defaultPetName: 'Pip',
    role: 'Curious break motivator',
  },
  bunny: {
    name: 'Lop Bunny',
    defaultPetName: 'Biscuit',
    role: 'Gentle study companion',
  },
};

export const PET_PALETTES: Record<
  PetSpecies,
  Record<PetPalette, SpeciesPaletteColors>
> = {
  shiba: {
    classic: {
      primary: '#E69F52',
      secondary: '#B46924',
      belly: '#FFF6EA',
      earInner: '#F4C5A6',
      nose: '#1E293B',
      cheek: '#F4978E',
    },
    midnight: {
      primary: '#334155',
      secondary: '#1E293B',
      belly: '#E2E8F0',
      earInner: '#94A3B8',
      nose: '#0F172A',
      cheek: '#FDA4AF',
    },
    sakura: {
      primary: '#F3B4BA',
      secondary: '#D97B86',
      belly: '#FFF5F6',
      earInner: '#FAD2D6',
      nose: '#4A2530',
      cheek: '#FB7185',
    },
    sage: {
      primary: '#7BA896',
      secondary: '#4D7C6B',
      belly: '#F0F7F4',
      earInner: '#B8D8CA',
      nose: '#1E293B',
      cheek: '#FCA5A5',
    },
  },
  cat: {
    classic: {
      primary: '#27303F',
      secondary: '#151B26',
      belly: '#F8FAFC',
      earInner: '#F5B7C2',
      nose: '#F48FB1',
      cheek: '#F9A8D4',
    },
    midnight: {
      primary: '#1E293B',
      secondary: '#0F172A',
      belly: '#CBD5E1',
      earInner: '#94A3B8',
      nose: '#64748B',
      cheek: '#94A3B8',
    },
    sakura: {
      primary: '#E7B5C2',
      secondary: '#BA7A8B',
      belly: '#FFF7F9',
      earInner: '#FBCFE8',
      nose: '#9D174D',
      cheek: '#F472B6',
    },
    sage: {
      primary: '#647D73',
      secondary: '#3E574D',
      belly: '#F4F9F6',
      earInner: '#F5C2C7',
      nose: '#334155',
      cheek: '#FDA4AF',
    },
  },
  panda: {
    classic: {
      primary: '#D96B38',
      secondary: '#7C2D12',
      belly: '#FFF5EB',
      earInner: '#FED7AA',
      nose: '#1E293B',
      cheek: '#FB923C',
    },
    midnight: {
      primary: '#475569',
      secondary: '#0F172A',
      belly: '#F1F5F9',
      earInner: '#CBD5E1',
      nose: '#0F172A',
      cheek: '#94A3B8',
    },
    sakura: {
      primary: '#E88D96',
      secondary: '#9F4A54',
      belly: '#FFF5F6',
      earInner: '#FECDD3',
      nose: '#4C1D24',
      cheek: '#FB7185',
    },
    sage: {
      primary: '#6E9B84',
      secondary: '#3A5F4D',
      belly: '#F2F8F5',
      earInner: '#D1FAE5',
      nose: '#1E293B',
      cheek: '#FCA5A5',
    },
  },
  bunny: {
    classic: {
      primary: '#E7D8C5',
      secondary: '#BFA78A',
      belly: '#FFFDF9',
      earInner: '#F5C4C4',
      nose: '#E07A8B',
      cheek: '#F9A8D4',
    },
    midnight: {
      primary: '#64748B',
      secondary: '#334155',
      belly: '#F1F5F9',
      earInner: '#CBD5E1',
      nose: '#1E293B',
      cheek: '#FDA4AF',
    },
    sakura: {
      primary: '#F6CED6',
      secondary: '#D698A5',
      belly: '#FFF9FA',
      earInner: '#FCE7F3',
      nose: '#BE185D',
      cheek: '#F472B6',
    },
    sage: {
      primary: '#97B8A6',
      secondary: '#628773',
      belly: '#F6FAF7',
      earInner: '#F5C4C4',
      nose: '#475569',
      cheek: '#FCA5A5',
    },
  },
};

export const ANIMATION_LABELS: Record<PetAnimationState, string> = {
  idle: 'Idle',
  walking: 'Walking',
  sleeping: 'Sleeping',
  happy: 'Happy',
  surprised: 'Surprised',
  working: 'Working',
};

export function getAnimationClass(state: PetAnimationState): string {
  switch (state) {
    case 'walking':
      return 'animate-pawmate-walking';
    case 'sleeping':
      return 'animate-pawmate-sleeping';
    case 'happy':
      return 'animate-pawmate-happy';
    case 'surprised':
      return 'animate-pawmate-surprised';
    case 'working':
      return 'animate-pawmate-working';
    case 'idle':
    default:
      return 'animate-pawmate-idle';
  }
}
