import { GoogleGenAI } from '@google/genai';
import type {
  AIPersonality,
  CompanionRequestPayload,
  DailySummaryRequestPayload,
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
  species: string
): string {
  const styleMap: Record<AIPersonality, string> = {
    gentle: 'Warm, calm, reassuring, and supportive.',
    coach: 'Crisp, structured, direct, and motivating.',
    playful: 'Lighthearted, upbeat, and endearing with subtle pet mannerisms.',
    minimal: 'Brief, factual, 1–2 sentences maximum.',
  };

  return `You are ${petName}, a ${species} Windows desktop companion inside PawMate. Tone: ${styleMap[personality]} Keep responses under 70 words unless summarizing daily productivity.`;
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
          payload.petSpecies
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
      reply: '',
      summary: '',
      source: 'offline',
      error:
        'GEMINI_API_KEY is not configured in the main process environment.',
    } as unknown as { summary: string; source: 'gemini' | 'offline'; error?: string };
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
