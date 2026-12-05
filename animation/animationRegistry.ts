import type { PetAnimationState } from '../types/pawmate';

export interface AnimationMetadata {
  id: PetAnimationState;
  label: string;
  description: string;
  frameCount: number;
  fps: number;
  loop: boolean;
}

export const CUSTOM_ANIMATION_STATES: PetAnimationState[] = [
  'idle',
  'sleeping',
  'walking_left',
  'walking_right',
  'running',
  'jumping',
  'sitting',
  'looking_around',
  'happy',
  'surprised',
  'playing',
  'dancing',
  'watching_cursor',
  'begging',
];

export const ANIMATION_REGISTRY: Record<PetAnimationState, AnimationMetadata> = {
  idle: {
    id: 'idle',
    label: 'Idle',
    description: 'Gentle breathing, ear micro-twitch, and blinking',
    frameCount: 4,
    fps: 6,
    loop: true,
  },
  sleeping: {
    id: 'sleeping',
    label: 'Sleeping',
    description: 'Curled resting pose with slow breath and floating Zzz',
    frameCount: 4,
    fps: 4,
    loop: true,
  },
  walking: {
    id: 'walking',
    label: 'Walking',
    description: 'Steady trot across desktop or taskbar',
    frameCount: 6,
    fps: 10,
    loop: true,
  },
  walking_left: {
    id: 'walking_left',
    label: 'Walking Left',
    description: 'Stepping leftward with alternating paws',
    frameCount: 6,
    fps: 10,
    loop: true,
  },
  walking_right: {
    id: 'walking_right',
    label: 'Walking Right',
    description: 'Stepping rightward with alternating paws',
    frameCount: 6,
    fps: 10,
    loop: true,
  },
  running: {
    id: 'running',
    label: 'Running',
    description: 'Energetic dash with forward lean and brisk paw cadence',
    frameCount: 6,
    fps: 14,
    loop: true,
  },
  jumping: {
    id: 'jumping',
    label: 'Jumping',
    description: 'Springy vertical leap with squash-and-stretch landing',
    frameCount: 5,
    fps: 10,
    loop: true,
  },
  sitting: {
    id: 'sitting',
    label: 'Sitting',
    description: 'Tucked posture resting attentively beside open windows',
    frameCount: 4,
    fps: 5,
    loop: true,
  },
  looking_around: {
    id: 'looking_around',
    label: 'Looking Around',
    description: 'Curious left-right head scan with perked ears',
    frameCount: 6,
    fps: 6,
    loop: true,
  },
  happy: {
    id: 'happy',
    label: 'Happy',
    description: 'Joyful bounce, arched happy eyes, and tail wag',
    frameCount: 6,
    fps: 10,
    loop: true,
  },
  surprised: {
    id: 'surprised',
    label: 'Surprised',
    description: 'Wide-eyed startle hop when clicked or startled',
    frameCount: 4,
    fps: 10,
    loop: false,
  },
  playing: {
    id: 'playing',
    label: 'Playing',
    description: 'Playful pounce and paw batting motion',
    frameCount: 6,
    fps: 10,
    loop: true,
  },
  dancing: {
    id: 'dancing',
    label: 'Dancing',
    description: 'Rhythmic side-to-side groove with paw waves',
    frameCount: 8,
    fps: 10,
    loop: true,
  },
  watching_cursor: {
    id: 'watching_cursor',
    label: 'Watching Cursor',
    description: 'Attentive gaze tracking your mouse movement',
    frameCount: 4,
    fps: 6,
    loop: true,
  },
  begging: {
    id: 'begging',
    label: 'Begging for Attention',
    description: 'Raised front paws and gentle attention-seeking wave',
    frameCount: 6,
    fps: 8,
    loop: true,
  },
  working: {
    id: 'working',
    label: 'Working',
    description: 'Focused typing posture synced with active work timer',
    frameCount: 4,
    fps: 8,
    loop: true,
  },
};

export function getAnimationMetadata(state: PetAnimationState): AnimationMetadata {
  return ANIMATION_REGISTRY[state] ?? ANIMATION_REGISTRY.idle;
}
