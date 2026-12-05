import type {
  CharacterStyle,
  CustomPetProfile,
  CustomPetRigColors,
  PetAnimationState,
  PetPalette,
  PetPersonality,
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

export const CHARACTER_STYLES: Array<{
  id: CharacterStyle;
  label: string;
  desc: string;
}> = [
  { id: 'cute_cartoon', label: 'Cute Cartoon', desc: 'Clean rounded outlines and warm shading' },
  { id: 'kawaii', label: 'Kawaii', desc: 'Chibi proportions and rosy highlights' },
  { id: 'pixel_art', label: 'Pixel Art', desc: 'Crisp retro grid aesthetic' },
  { id: 'anime', label: 'Anime Inspired', desc: 'Expressive eyes and sharp ear tufts' },
  { id: 'soft_3d', label: 'Soft 3D Cartoon', desc: 'Sculpted gradients and soft fur depth' },
  { id: 'fantasy', label: 'Fantasy Creature', desc: 'Whimsical crests and starlit accents' },
];

export const PET_PERSONALITIES: Array<{
  id: PetPersonality;
  label: string;
  desc: string;
}> = [
  { id: 'calm', label: 'Calm', desc: 'Mostly rests, sleeps, and watches gently' },
  { id: 'playful', label: 'Playful', desc: 'Frequently trots, hops, and chases toys' },
  { id: 'energetic', label: 'Energetic', desc: 'Fast sprints, jumps, and frequent dances' },
  { id: 'shy', label: 'Shy', desc: 'Peeks around carefully and tucks paws in' },
  { id: 'friendly', label: 'Friendly', desc: 'Watches your cursor and greets you often' },
];

export const SPECIES_INFO: Record<
  PetSpecies,
  {
    name: string;
    defaultPetName: string;
    role: string;
    defaultStyle: CharacterStyle;
    defaultPersonality: PetPersonality;
    earType: CustomPetProfile['earType'];
    idleQuirk: string;
    trickLabel: string;
  }
> = {
  cat: {
    name: 'Cat',
    defaultPetName: 'Snowball',
    role: 'Purring taskbar observer',
    defaultStyle: 'soft_3d',
    defaultPersonality: 'calm',
    earType: 'pointed',
    idleQuirk: 'Curls fluffy tail and blinks slowly',
    trickLabel: 'Yarn Pounce',
  },
  dog: {
    name: 'Dog',
    defaultPetName: 'Mochi',
    role: 'Loyal focus companion',
    defaultStyle: 'cute_cartoon',
    defaultPersonality: 'friendly',
    earType: 'pointed',
    idleQuirk: 'Wags tail happily whenever you move the mouse',
    trickLabel: 'Play Fetch',
  },
  puppy: {
    name: 'Puppy',
    defaultPetName: 'Sunny',
    role: 'Cheerful Corgi pup',
    defaultStyle: 'soft_3d',
    defaultPersonality: 'playful',
    earType: 'pointed',
    idleQuirk: 'Perks big ears and bounces happily',
    trickLabel: 'Happy Spin',
  },
  rabbit: {
    name: 'Rabbit',
    defaultPetName: 'Biscuit',
    role: 'Gentle study bunny',
    defaultStyle: 'kawaii',
    defaultPersonality: 'shy',
    earType: 'floppy',
    idleQuirk: 'Twitches nose and wiggles long ears',
    trickLabel: 'Clover Hop',
  },
  panda: {
    name: 'Panda',
    defaultPetName: 'Pip',
    role: 'Relaxed break buddy',
    defaultStyle: 'cute_cartoon',
    defaultPersonality: 'calm',
    earType: 'round',
    idleQuirk: 'Nibbles calmly and rolls side to side',
    trickLabel: 'Bamboo Roll',
  },
  penguin: {
    name: 'Penguin',
    defaultPetName: 'Pebble',
    role: 'Waddling sprint timer',
    defaultStyle: 'kawaii',
    defaultPersonality: 'playful',
    earType: 'round',
    idleQuirk: 'Flaps flippers when starting a session',
    trickLabel: 'Belly Slide',
  },
  fox: {
    name: 'Fox',
    defaultPetName: 'Amber',
    role: 'Clever coding fox',
    defaultStyle: 'anime',
    defaultPersonality: 'energetic',
    earType: 'pointed',
    idleQuirk: 'Flicks bushy tail and scans the screen',
    trickLabel: 'Tail Twirl',
  },
  hamster: {
    name: 'Hamster',
    defaultPetName: 'Nutmeg',
    role: 'Pocket desk cheerleader',
    defaultStyle: 'kawaii',
    defaultPersonality: 'energetic',
    earType: 'round',
    idleQuirk: 'Puffs cheeks and scurries along the bar',
    trickLabel: 'Seed Dash',
  },
  bear: {
    name: 'Bear',
    defaultPetName: 'Bruno',
    role: 'Steady deep-work bear',
    defaultStyle: 'soft_3d',
    defaultPersonality: 'calm',
    earType: 'round',
    idleQuirk: 'Nods steadily while you focus',
    trickLabel: 'Cozy Stretch',
  },
  duck: {
    name: 'Duck',
    defaultPetName: 'Quackers',
    role: 'Rubber-duck debugger',
    defaultStyle: 'cute_cartoon',
    defaultPersonality: 'friendly',
    earType: 'round',
    idleQuirk: 'Listens patiently to tricky bugs',
    trickLabel: 'Wing Flap',
  },
  owl: {
    name: 'Owl',
    defaultPetName: 'Ollie',
    role: 'Late-night study owl',
    defaultStyle: 'anime',
    defaultPersonality: 'calm',
    earType: 'tufted',
    idleQuirk: 'Tilts head 18 degrees to inspect code',
    trickLabel: 'Wise Hoot',
  },
  dinosaur: {
    name: 'Dinosaur',
    defaultPetName: 'Rexy',
    role: 'Tiny desk dino',
    defaultStyle: 'pixel_art',
    defaultPersonality: 'playful',
    earType: 'horns',
    idleQuirk: 'Does tiny stomp hops on break bell',
    trickLabel: 'Mini Roar',
  },
  dragon: {
    name: 'Dragon',
    defaultPetName: 'Ember',
    role: 'Mythic focus guardian',
    defaultStyle: 'fantasy',
    defaultPersonality: 'energetic',
    earType: 'horns',
    idleQuirk: 'Flutters wings when cheering you on',
    trickLabel: 'Spark Wing',
  },
  turtle: {
    name: 'Turtle',
    defaultPetName: 'Shelly',
    role: 'Unhurried mindfulness pal',
    defaultStyle: 'cute_cartoon',
    defaultPersonality: 'calm',
    earType: 'round',
    idleQuirk: 'Tucks into shell when resting',
    trickLabel: 'Shell Spin',
  },
  squirrel: {
    name: 'Squirrel',
    defaultPetName: 'Acorn',
    role: 'Quick sprint companion',
    defaultStyle: 'cute_cartoon',
    defaultPersonality: 'energetic',
    earType: 'tufted',
    idleQuirk: 'Bobs fluffy tail rapidly',
    trickLabel: 'Acorn Toss',
  },
  shiba: {
    name: 'Shiba Inu',
    defaultPetName: 'Mochi',
    role: 'Loyal taskbar buddy',
    defaultStyle: 'cute_cartoon',
    defaultPersonality: 'friendly',
    earType: 'pointed',
    idleQuirk: 'Wags curled tail',
    trickLabel: 'Play Fetch',
  },
  bunny: {
    name: 'Lop Bunny',
    defaultPetName: 'Biscuit',
    role: 'Gentle study companion',
    defaultStyle: 'kawaii',
    defaultPersonality: 'shy',
    earType: 'floppy',
    idleQuirk: 'Ear wiggle',
    trickLabel: 'Clover Hop',
  },
  custom: {
    name: 'Custom Pet',
    defaultPetName: 'My Pet',
    role: 'Uploaded personal companion',
    defaultStyle: 'soft_3d',
    defaultPersonality: 'friendly',
    earType: 'pointed',
    idleQuirk: 'Custom articulated companion rig',
    trickLabel: 'Happy Dance',
  },
};

export const GALLERY_SPECIES_ORDER: PetSpecies[] = [
  'cat',
  'dog',
  'puppy',
  'rabbit',
  'panda',
  'penguin',
  'fox',
  'hamster',
  'bear',
  'duck',
  'owl',
  'dinosaur',
  'dragon',
  'turtle',
  'squirrel',
];

const BASE_SPECIES_COLORS: Record<PetSpecies, SpeciesPaletteColors> = {
  cat: { primary: '#E2E8F0', secondary: '#94A3B8', belly: '#FFFFFF', earInner: '#F9B4C4', nose: '#E11D48', cheek: '#FDA4AF' },
  dog: { primary: '#E69F52', secondary: '#B46924', belly: '#FFF6EA', earInner: '#F4C5A6', nose: '#1E293B', cheek: '#F4978E' },
  puppy: { primary: '#E8A55C', secondary: '#B76E28', belly: '#FFF9F2', earInner: '#F7C2B0', nose: '#292524', cheek: '#FCA5A5' },
  rabbit: { primary: '#EFE5D8', secondary: '#B8A28B', belly: '#FFFDF9', earInner: '#F5C4C4', nose: '#E07A8B', cheek: '#F9A8D4' },
  panda: { primary: '#F8FAFC', secondary: '#1E293B', belly: '#FFFFFF', earInner: '#334155', nose: '#0F172A', cheek: '#FCA5A5' },
  penguin: { primary: '#334155', secondary: '#0F172A', belly: '#F8FAFC', earInner: '#64748B', nose: '#F59E0B', cheek: '#FDA4AF' },
  fox: { primary: '#EA722C', secondary: '#9A3412', belly: '#FFF7ED', earInner: '#FED7AA', nose: '#1E293B', cheek: '#FB923C' },
  hamster: { primary: '#E5B278', secondary: '#A16207', belly: '#FEFCE8', earInner: '#FDE68A', nose: '#EC4899', cheek: '#F472B6' },
  bear: { primary: '#9C6B43', secondary: '#5C3A21', belly: '#E7D3BE', earInner: '#D6B494', nose: '#1C1917', cheek: '#F4978E' },
  duck: { primary: '#FACC15', secondary: '#CA8A04', belly: '#FEF9C3', earInner: '#FDE047', nose: '#F97316', cheek: '#FB7185' },
  owl: { primary: '#8B735B', secondary: '#4A3B2C', belly: '#F5EFE6', earInner: '#D6C7B2', nose: '#F59E0B', cheek: '#F4978E' },
  dinosaur: { primary: '#4ADE80', secondary: '#15803D', belly: '#DCFCE7', earInner: '#86EFAC', nose: '#14532D', cheek: '#86EFAC' },
  dragon: { primary: '#6366F1', secondary: '#3730A3', belly: '#E0E7FF', earInner: '#A5B4FC', nose: '#312E81', cheek: '#F472B6' },
  turtle: { primary: '#34D399', secondary: '#065F46', belly: '#ECFDF5', earInner: '#6EE7B7', nose: '#064E3B', cheek: '#FDA4AF' },
  squirrel: { primary: '#C26D3D', secondary: '#7C2D12', belly: '#FFEDD5', earInner: '#FDBA74', nose: '#292524', cheek: '#FB923C' },
  shiba: { primary: '#E69F52', secondary: '#B46924', belly: '#FFF6EA', earInner: '#F4C5A6', nose: '#1E293B', cheek: '#F4978E' },
  bunny: { primary: '#E7D8C5', secondary: '#BFA78A', belly: '#FFFDF9', earInner: '#F5C4C4', nose: '#E07A8B', cheek: '#F9A8D4' },
  custom: { primary: '#94A3B8', secondary: '#475569', belly: '#F8FAFC', earInner: '#F5C4C4', nose: '#1E293B', cheek: '#FDA4AF' },
};

export function getSpeciesColors(
  species: PetSpecies,
  palette: PetPalette,
  override?: CustomPetRigColors
): SpeciesPaletteColors {
  if (override) {
    return {
      primary: override.coatPrimary,
      secondary: override.coatSecondary,
      belly: override.belly,
      earInner: override.earInner,
      nose: override.nose,
      cheek: override.cheek,
    };
  }
  const base = BASE_SPECIES_COLORS[species] ?? BASE_SPECIES_COLORS.dog;
  if (palette === 'midnight') {
    return { ...base, primary: '#334155', secondary: '#0F172A', belly: '#E2E8F0' };
  }
  if (palette === 'sakura') {
    return { ...base, primary: '#F3B4BA', secondary: '#BE5A6A', belly: '#FFF5F6' };
  }
  if (palette === 'sage') {
    return { ...base, primary: '#7BA896', secondary: '#3F6E5D', belly: '#F0F7F4' };
  }
  if (palette === 'golden') {
    return { ...base, primary: '#F5B841', secondary: '#B45309', belly: '#FFFBEB' };
  }
  return base;
}

export const ANIMATION_LABELS: Record<PetAnimationState, string> = {
  idle: 'Idle',
  sleeping: 'Sleeping',
  walking: 'Walking',
  walking_left: 'Walking Left',
  walking_right: 'Walking Right',
  running: 'Running',
  jumping: 'Jumping',
  sitting: 'Sitting',
  looking_around: 'Looking Around',
  happy: 'Happy',
  surprised: 'Surprised',
  playing: 'Playing',
  dancing: 'Dancing',
  watching_cursor: 'Watching Cursor',
  begging: 'Begging',
  working: 'Working',
};

export function getAnimationClass(state: PetAnimationState): string {
  switch (state) {
    case 'walking':
    case 'walking_left':
    case 'walking_right':
      return 'animate-pawmate-walking';
    case 'running':
      return 'animate-pawmate-running';
    case 'jumping':
      return 'animate-pawmate-jumping';
    case 'sleeping':
      return 'animate-pawmate-sleeping';
    case 'sitting':
      return 'animate-pawmate-sitting';
    case 'looking_around':
      return 'animate-pawmate-looking';
    case 'happy':
      return 'animate-pawmate-happy';
    case 'surprised':
      return 'animate-pawmate-surprised';
    case 'playing':
      return 'animate-pawmate-playing';
    case 'dancing':
      return 'animate-pawmate-dancing';
    case 'watching_cursor':
      return 'animate-pawmate-watching';
    case 'begging':
      return 'animate-pawmate-begging';
    case 'working':
      return 'animate-pawmate-working';
    case 'idle':
    default:
      return 'animate-pawmate-idle';
  }
}
