import { NextRequest, NextResponse } from 'next/server';
import { Type } from '@google/genai';
import { getGeminiClient } from '@/lib/geminiServer';
import type { PetPhotoAnalyzePayload } from '@/types/pawmate';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<PetPhotoAnalyzePayload>;
    if (!body.imageDataUrl || typeof body.imageDataUrl !== 'string') {
      return NextResponse.json(
        { error: 'An uploaded image data URL is required.' },
        { status: 400 }
      );
    }

    const match = body.imageDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json(
        { error: 'Invalid image data format.' },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();
    if (!ai) {
      return NextResponse.json(
        {
          error:
            'Gemini API key is not configured on the server. Local canvas rig analysis remains available.',
        },
        { status: 503 }
      );
    }

    const mimeType = match[1];
    const base64Data = match[2];

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          {
            text: `Analyze this pet photograph named "${body.petName || 'Companion'}" for an animated desktop companion rig (${body.style || 'soft_3d'} style). Identify the closest animal species, suitable personality, ear shape, and matching coat hex colors.`,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            species: {
              type: Type.STRING,
              description:
                'One of: cat, dog, puppy, rabbit, panda, penguin, fox, hamster, bear, duck, owl, dinosaur, dragon, turtle, squirrel',
            },
            personality: {
              type: Type.STRING,
              description: 'One of: calm, playful, energetic, shy, friendly',
            },
            earType: {
              type: Type.STRING,
              description: 'One of: pointed, floppy, round, tufted, horns',
            },
            coatPrimary: { type: Type.STRING, description: 'Hex color like #E69F52' },
            coatSecondary: { type: Type.STRING, description: 'Darker hex shade like #B46924' },
            belly: { type: Type.STRING, description: 'Light belly hex like #FFF6EA' },
            tagline: { type: Type.STRING, description: 'Short 5-word companion tagline' },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      species?: string;
      personality?: string;
      earType?: string;
      coatPrimary?: string;
      coatSecondary?: string;
      belly?: string;
      tagline?: string;
    };

    return NextResponse.json({
      species: parsed.species || 'custom',
      personality: parsed.personality || 'friendly',
      earType: parsed.earType || 'pointed',
      rigColors: {
        coatPrimary: parsed.coatPrimary || '#D6A87C',
        coatSecondary: parsed.coatSecondary || '#8B6240',
        belly: parsed.belly || '#FFF9F2',
        earInner: '#F5C4C4',
        nose: '#1E293B',
        cheek: '#FCA5A5',
      },
      tagline: parsed.tagline || 'Custom animated companion',
      source: 'gemini',
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to analyze pet photo.' },
      { status: 500 }
    );
  }
}
