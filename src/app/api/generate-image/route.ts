'''
import { NextRequest, NextResponse } from 'next/server';
import { getSmartImage } from '@/lib/ai-providers';

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const fullPrompt = `
        Generate a photorealistic, high-quality, professional image for a construction or home improvement context.
        The image should look like it was taken by an architectural photographer.
        Subject: ${prompt}.
        Style: Clean, modern, well-lit, showing high-quality workmanship.
        Do not include any text, logos, or people in the image.
    `;

    // Use the new getSmartImage function.
    // The primary provider can be toggled here if needed.
    const imageResponse = await getSmartImage(fullPrompt, 'openai');

    // The response already contains the URL and provider info.
    return NextResponse.json(imageResponse);

  } catch (error: any) {
    console.error("Error in generate-image API:", error);
    return NextResponse.json({ error: error.message || 'Failed to generate image' }, { status: 500 });
  }
}
'''