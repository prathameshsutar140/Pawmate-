import { NextRequest, NextResponse } from 'next/server';
import { buildPersonalityInstruction, getGeminiClient } from '@/lib/geminiServer';
import type { CompanionRequestPayload } from '@/types/pawmate';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<CompanionRequestPayload>;

    if (!body.message || typeof body.message !== 'string') {
      return NextResponse.json(
        { error: 'A message string is required.' },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();
    if (!ai) {
      return NextResponse.json(
        {
          error:
            'Gemini AI key is not configured on the server. PawMate local offline companion remains available.',
        },
        { status: 503 }
      );
    }

    const petName = body.petName || 'Mochi';
    const petSpecies = body.petSpecies || 'shiba';
    const personality = body.personality || 'gentle';
    const minsLeft = Math.max(0, Math.ceil((body.remainingSeconds ?? 0) / 60));

    const contextBlock = [
      `Current timer phase: ${body.timerPhase ?? 'work'} (${body.timerStatus ?? 'idle'}, ${minsLeft} minutes remaining).`,
      `Today focus minutes logged: ${body.todayFocusMinutes ?? 0}.`,
      `Completed focus cycles today: ${body.completedCyclesToday ?? 0}.`,
    ].join(' ');

    const recentHistory = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .map((m) => `${m.role === 'user' ? 'User' : petName}: ${m.content}`)
          .join('\n')
      : '';

    const prompt = [
      `Context: ${contextBlock}`,
      recentHistory ? `Recent conversation:\n${recentHistory}` : '',
      `User message: ${body.message.trim().slice(0, 600)}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: buildPersonalityInstruction(
          personality,
          petName,
          petSpecies
        ),
      },
    });

    const reply = (response.text ?? '').trim();
    if (!reply) {
      return NextResponse.json(
        { error: 'Gemini returned an empty response.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply, source: 'gemini' });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to reach Gemini API.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
