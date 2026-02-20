'''
import { NextRequest, NextResponse } from 'next/server';
import { getSmartResponse } from '@/lib/ai-providers';

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    const prompt = `
        ANALYZE the website at the URL: ${url}
        TASK: Extract branding information.
        1.  **logoUrl**: Find the absolute URL to the company's primary logo. It is often in an <img src=...>, <a>, or <svg> tag near the top of the page.
        2.  **primaryColor**: Identify the main brand color (in HEX format, e.g., '#1A2B3C'). This is typically used in buttons, headers, or links.
        3.  **secondaryColor**: Identify a secondary or accent color (in HEX format).

        RULES:
        - Respond with ONLY a single, valid JSON object: { "logoUrl": string | null, "primaryColor": string | null, "secondaryColor": string | null }.
        - If a value cannot be found, you MUST return null for that key.
    `;

    // Use the new getSmartResponse function with auto-fallback
    const smartResponse = await getSmartResponse(prompt);

    // The data is already parsed JSON from the smart function
    const branding = smartResponse.data;

    return NextResponse.json({
      ...branding,
      processedBy: { // Add the indicator of which AI model was used
        provider: smartResponse.provider,
        model: smartResponse.model,
      },
    });

  } catch (error: any) {
    console.error("Error in analyze-branding API:", error);
    return NextResponse.json({ error: error.message || 'Failed to analyze website' }, { status: 500 });
  }
}
'''