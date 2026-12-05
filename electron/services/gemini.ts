import { GoogleGenAI, Type } from '@google/genai';
import type {
  AIPersonality,
  CompanionRequestPayload,
  CustomPetProfile,
  CustomPetRigColors,
  DailySummaryRequestPayload,
  PetPersonality,
  PetPhotoAnalyzePayload,
  PetSpecies,
} from '../../types/pawmate';

function getMainGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemPrompt(
  personality: AIPersonality,
  petName: string,
  species: string,
  petPersonality?: PetPersonality
): string {
  const styleMap: Record<AIPersonality, string> = {
    gentle: 'Warm, calm, reassuring, and supportive.',
    coach: 'Crisp, structured, direct, and motivating.',
    playful: 'Lighthearted, upbeat, and endearing with subtle pet mannerisms.',
    minimal: 'Brief, factual, 1–2 sentences maximum.',
  };

  const behaviorFlavor = petPersonality
    ? ` Character temperament: ${petPersonality}.`
    : '';

  return `You are ${petName}, a ${species} Windows desktop companion inside PawMate. Tone: ${styleMap[personality]}.${behaviorFlavor} Keep responses under 70 words unless summarizing daily productivity.`;
}

export async function askMainGeminiCompanion(
  payload: CompanionRequestPayload
): Promise<{ reply: string; source: 'gemini' | 'offline'; error?: string }> {
  const ai = getMainGeminiClient();
  if (!ai) {
    return {
      reply: '',
      source: 'offline',
      error:
        'GEMINI_API_KEY is not configured in the main process environment. Switch to Offline Mode or set GEMINI_API_KEY.',
    };
  }

  try {
    const minsLeft = Math.max(0, Math.ceil(payload.remainingSeconds / 60));
    const history = (payload.history || [])
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'User' : payload.petName}: ${m.content}`)
      .join('\n');

    const prompt = [
      `Context: ${payload.timerPhase} phase (${payload.timerStatus}, ${minsLeft}m left). Focus today: ${payload.todayFocusMinutes}m across ${payload.completedCyclesToday} cycles.`,
      history ? `Conversation:\n${history}` : '',
      `User: ${payload.message.slice(0, 600)}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const res = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: buildSystemPrompt(
          payload.personality,
          payload.petName,
          payload.petSpecies,
          payload.petPersonality
        ),
      },
    });

    const reply = (res.text ?? '').trim();
    if (!reply) {
      return {
        reply: '',
        source: 'offline',
        error: 'Gemini returned an empty response.',
      };
    }

    return { reply, source: 'gemini' };
  } catch (err) {
    return {
      reply: '',
      source: 'offline',
      error: err instanceof Error ? err.message : 'Gemini request failed.',
    };
  }
}

export async function generateMainDailySummary(
  payload: DailySummaryRequestPayload
): Promise<{ summary: string; source: 'gemini' | 'offline'; error?: string }> {
  const ai = getMainGeminiClient();
  if (!ai) {
    return {
      summary: '',
      source: 'offline',
      error: 'GEMINI_API_KEY is not configured in the main process environment.',
    };
  }

  try {
    const d = payload.dailyStats;
    const prompt = [
      `Summarize today's productivity in 2–3 sentences based strictly on these metrics:`,
      `Date: ${d.date}, Focus: ${d.focusMinutes}m (${d.completedWorkCount} completed, ${d.skippedWorkCount} skipped), Breaks: ${d.breakMinutes}m, 7-day focus: ${payload.weeklyTotalFocusMinutes}m, Streak: ${payload.streakDays} days.`,
    ].join('\n');

    const res = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: buildSystemPrompt(
          payload.personality,
          payload.petName,
          'companion'
        ),
      },
    });

    const summary = (res.text ?? '').trim();
    if (!summary) {
      return {
        summary: '',
        source: 'offline',
        error: 'Gemini returned an empty summary.',
      };
    }
    return { summary, source: 'gemini' };
  } catch (err) {
    return {
      summary: '',
      source: 'offline',
      error: err instanceof Error ? err.message : 'Daily summary failed.',
    };
  }
}

export async function analyzeMainPetPhoto(
  payload: PetPhotoAnalyzePayload
): Promise<{
  species: PetSpecies;
  personality: PetPersonality;
  earType: CustomPetProfile['earType'];
  rigColors: CustomPetRigColors;
  tagline: string;
  source: 'gemini' | 'offline';
  error?: string;
}> {
  const fallbackRig: CustomPetRigColors = {
    coatPrimary: '#D6A87C',
    coatSecondary: '#8B6240',
    belly: '#FFF9F2',
    earInner: '#F5C4C4',
    nose: '#1E293B',
    cheek: '#FCA5A5',
  };

  const ai = getMainGeminiClient();
  if (!ai) {
    return {
      species: 'custom',
      personality: 'friendly',
      earType: 'pointed',
      rigColors: fallbackRig,
      tagline: 'Custom animated companion',
      source: 'offline',
      error: 'GEMINI_API_KEY is not configured in the main process environment.',
    };
  }

  const match = payload.imageDataUrl.match(
    /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/
  );
  if (!match) {
    return {
      species: 'custom',
      personality: 'friendly',
      earType: 'pointed',
      rigColors: fallbackRig,
      tagline: 'Custom animated companion',
      source: 'offline',
      error: 'Invalid image data URL.',
    };
  }

  try {
    const res = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: match[1],
              data: match[2],
            },
          },
          {
            text: `Analyze this pet photograph named "${payload.petName}" for an animated desktop companion rig (${payload.style} style). Identify the closest animal species, suitable personality, ear shape, and matching coat hex colors.`,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            species: { type: Type.STRING },
            personality: { type: Type.STRING },
            earType: { type: Type.STRING },
            coatPrimary: { type: Type.STRING },
            coatSecondary: { type: Type.STRING },
            belly: { type: Type.STRING },
            tagline: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse((res.text ?? '{}').trim()) as {
      species?: PetSpecies;
      personality?: PetPersonality;
      earType?: CustomPetProfile['earType'];
      coatPrimary?: string;
      coatSecondary?: string;
      belly?: string;
      tagline?: string;
    };

    return {
      species: parsed.species || 'custom',
      personality: parsed.personality || 'friendly',
      earType: parsed.earType || 'pointed',
      rigColors: {
        coatPrimary: parsed.coatPrimary || fallbackRig.coatPrimary,
        coatSecondary: parsed.coatSecondary || fallbackRig.coatSecondary,
        belly: parsed.belly || fallbackRig.belly,
        earInner: fallbackRig.earInner,
        nose: fallbackRig.nose,
        cheek: fallbackRig.cheek,
      },
      tagline: parsed.tagline || 'Custom animated companion',
      source: 'gemini',
    };
  } catch (err) {
    return {
      species: 'custom',
      personality: 'friendly',
      earType: 'pointed',
      rigColors: fallbackRig,
      tagline: 'Custom animated companion',
      source: 'offline',
      error: err instanceof Error ? err.message : 'Photo analysis failed.',
    };
  }
}
