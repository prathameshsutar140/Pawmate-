import { NextRequest, NextResponse } from 'next/server';
import { buildPersonalityInstruction, getGeminiClient } from '@/lib/geminiServer';
import type { DailySummaryRequestPayload } from '@/types/pawmate';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<DailySummaryRequestPayload>;
    if (!body.dailyStats) {
      return NextResponse.json(
        { error: 'Daily statistics payload is required.' },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();
    if (!ai) {
      return NextResponse.json(
        {
          error:
            'Gemini AI key is not configured on the server. Local offline summary remains available.',
        },
        { status: 503 }
      );
    }

    const petName = body.petName || 'Mochi';
    const personality = body.personality || 'gentle';
    const d = body.dailyStats;

    const prompt = [
      `Write a concise 2-to-3 sentence daily productivity summary for the user based strictly on these real local records:`,
      `- Date: ${d.date}`,
      `- Deep work logged: ${d.focusMinutes} minutes across ${d.completedWorkCount} completed sessions (${d.skippedWorkCount} skipped).`,
      `- Break recovery logged: ${d.breakMinutes} minutes across ${d.completedBreakCount} completed breaks.`,
      `- Weekly 7-day focus total: ${body.weeklyTotalFocusMinutes ?? 0} minutes.`,
      `- Active streak: ${body.streakDays ?? 0} days.`,
      `Offer one practical, gentle closing suggestion for tomorrow or rest.`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: buildPersonalityInstruction(
          personality,
          petName,
          'companion'
        ),
      },
    });

    const summary = (response.text ?? '').trim();
    if (!summary) {
      return NextResponse.json(
        { error: 'Gemini returned an empty summary.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ summary, source: 'gemini' });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to generate AI summary.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
