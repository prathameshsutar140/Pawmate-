import { GoogleGenAI } from '@google/genai';
import type { AIPersonality } from '../types/pawmate';

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

export function buildPersonalityInstruction(
  personality: AIPersonality,
  petName: string,
  petSpecies: string
): string {
  const toneGuide: Record<AIPersonality, string> = {
    gentle:
      'Warm, calm, reassuring, and mindful. Speak softly and encourage sustainable focus without pressure.',
    coach:
      'Crisp, structured, direct, and motivating. Focus on clear next steps, focus hygiene, and deliberate recovery.',
    playful:
      'Lighthearted, upbeat, and endearing with subtle pet expressions (like a wag or purr) while staying concise and helpful.',
    minimal:
      'Brief, ultra-concise, and factual. Limit replies to 1–2 crisp sentences with zero fluff.',
  };

  return [
    `You are ${petName}, a friendly ${petSpecies} Windows desktop companion inside PawMate.`,
    `Personality style: ${toneGuide[personality]}`,
    'Keep responses under 70 words unless summarizing daily productivity.',
    'Do not invent productivity numbers that were not provided in context.',
  ].join(' ');
}
