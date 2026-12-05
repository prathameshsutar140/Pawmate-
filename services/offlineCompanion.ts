import type {
  AIPersonality,
  DailyStatsSummary,
  PetSpecies,
  TimerPhase,
  TimerStatus,
} from '../types/pawmate';
import { formatMinutesReadable } from './statsEngine';

const SPECIES_FLAVOR: Record<PetSpecies, string> = {
  cat: 'soft purr',
  dog: 'happy tail wag',
  puppy: 'bouncy ear perk',
  rabbit: 'happy nose twitch',
  panda: 'gentle ear wiggle',
  penguin: 'cheerful flipper flap',
  fox: 'bushy tail swish',
  hamster: 'tiny cheek wiggle',
  bear: 'warm steady nod',
  duck: 'encouraging quack',
  owl: 'wise head tilt',
  dinosaur: 'playful mini stomp',
  dragon: 'sparkling wing flutter',
  turtle: 'calm shell nod',
  squirrel: 'fluffy tail bob',
  shiba: 'tail wag',
  bunny: 'happy nose twitch',
  custom: 'cheerful bounce',
};

export function generateOfflineReply(params: {
  message: string;
  personality: AIPersonality;
  petName: string;
  petSpecies: PetSpecies;
  timerPhase: TimerPhase;
  timerStatus: TimerStatus;
  remainingSeconds: number;
  todayFocusMinutes: number;
  completedCyclesToday: number;
}): string {
  const minsLeft = Math.max(1, Math.ceil(params.remainingSeconds / 60));
  const flavor = SPECIES_FLAVOR[params.petSpecies];
  const lower = params.message.toLowerCase();

  if (lower.includes('break') || lower.includes('tired') || lower.includes('rest')) {
    switch (params.personality) {
      case 'coach':
        return `${params.petName} gives a crisp nod. Recovery locks in focus—stand up, drink water, and step away from the screen when the 15-minute break hits.`;
      case 'playful':
        return `*${flavor}* Time to stretch those paws! Even ${params.petName} knows chasing focus without a water break makes whiskers droop.`;
      case 'minimal':
        return `${params.petName}: ${params.timerPhase === 'break' ? `${minsLeft}m left in break.` : `${minsLeft}m until break. Hydrate and rest your eyes.`}`;
      case 'gentle':
      default:
        return `${params.petName} sits calmly beside your taskbar (${flavor}). You've already logged ${formatMinutesReadable(params.todayFocusMinutes)} today—take a gentle stretch and let your eyes rest.`;
    }
  }

  if (lower.includes('stat') || lower.includes('progress') || lower.includes('today')) {
    return `${params.petName} checked your local notebook: ${formatMinutesReadable(params.todayFocusMinutes)} of deep work and ${params.completedCyclesToday} completed focus cycles today.`;
  }

  switch (params.personality) {
    case 'coach':
      return params.timerPhase === 'work'
        ? `${minsLeft} minutes left in this focus block. Pick one clear deliverable and protect your attention until the bell.`
        : `Break mode active (${minsLeft}m left). Step away from the keyboard so the next 50-minute block starts sharp.`;
    case 'playful':
      return `*${flavor}* ${params.petName} is cheering from the taskbar! ${
        params.timerStatus === 'running'
          ? `We've got ${minsLeft} minutes on the clock—you've got this!`
          : `Ready whenever you hit Start for a 50-minute sprint!`
      }`;
    case 'minimal':
      return `${params.petName}: ${params.timerPhase === 'work' ? 'Focus' : 'Break'} · ${minsLeft}m remaining · ${params.completedCyclesToday} cycles today.`;
    case 'gentle':
    default:
      return `${params.petName} offers a quiet ${flavor}. Whether you're in deep focus or taking a breather, steady 50/15 rhythms add up quickly.`;
  }
}

export function generateOfflineDailySummary(params: {
  petName: string;
  personality: AIPersonality;
  dailyStats: DailyStatsSummary;
  weeklyTotalFocusMinutes: number;
  streakDays: number;
}): string {
  const { dailyStats, weeklyTotalFocusMinutes, streakDays, petName } = params;

  if (dailyStats.focusMinutes === 0 && dailyStats.completedWorkCount === 0) {
    return `${petName} is ready on your taskbar whenever you begin your first 50-minute session. Every completed block is logged locally on your machine.`;
  }

  const focusStr = formatMinutesReadable(dailyStats.focusMinutes);
  const breakStr = formatMinutesReadable(dailyStats.breakMinutes);
  const weekStr = formatMinutesReadable(weeklyTotalFocusMinutes);

  return `Today you completed ${dailyStats.completedWorkCount} focus sessions (${focusStr} of deep work) and ${dailyStats.completedBreakCount} restorative breaks (${breakStr}), bringing your 7-day total to ${weekStr} across a ${streakDays}-day streak. ${petName} recommends ending your day with a screen-free stretch.`;
}
