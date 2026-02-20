import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';
import OpenAI from 'openai';

// 1. Initialize API Clients
const geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
const openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY as string });

// 2. Define Types
export type AiProvider = 'gemini' | 'openai';
export type AiModel = 'gemini-1.5-pro' | 'gpt-4o' | 'dall-e-3' | 'imagen-2';

interface SmartResponse {
  data: any; // The parsed JSON data from the model
  provider: AiProvider;
  model: AiModel;
}

interface SmartImageResponse {
    imageUrl: string;
    provider: AiProvider;
    model: AiModel;
}

// 3. The Core getSmartResponse Function (for text)
export async function getSmartResponse(
  prompt: string,
  primaryProvider: AiProvider = 'gemini'
): Promise<SmartResponse> {
    try {
        // Attempt 1: Try the primary provider
        if (primaryProvider === 'gemini') {
            const model: AiModel = 'gemini-1.5-pro';
            const data = await getGeminiCompletion(prompt, model);
            return { data, provider: 'gemini', model };
        } else {
            const model: AiModel = 'gpt-4o';
            const data = await getOpenAICompletion(prompt, model);
            return { data, provider: 'openai', model };
        }
    } catch (error: any) {
        console.warn(`Primary AI provider (${primaryProvider}) failed. Reason: ${error.message}. Retrying with fallback...`);

        // Attempt 2: Fallback to the secondary provider
        try {
            if (primaryProvider === 'gemini') {
                const model: AiModel = 'gpt-4o';
                const data = await getOpenAICompletion(prompt, model);
                return { data, provider: 'openai', model };
            } else {
                const model: AiModel = 'gemini-1.5-pro';
                const data = await getGeminiCompletion(prompt, model);
                return { data, provider: 'gemini', model };
            }
        } catch (fallbackError: any) {
            console.error(`Fallback AI provider also failed. Reason: ${fallbackError.message}`);
            throw new Error(`Both primary and fallback AI providers failed. Last error: ${fallbackError.message}`);
        }
    }
}

// 4. NEW: Smart Image Generation Function
export async function getSmartImage(
    prompt: string,
    primaryProvider: AiProvider = 'openai' // DALL-E is a common choice
): Promise<SmartImageResponse> {
    console.log(`Attempting to generate image with ${primaryProvider}`);
    if (primaryProvider === 'openai') {
        await new Promise(resolve => setTimeout(resolve, 1200)); // Fake delay
        return {
            imageUrl: `https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?q=80&w=2070`, // Placeholder 1
            provider: 'openai',
            model: 'dall-e-3'
        }
    } else {
        await new Promise(resolve => setTimeout(resolve, 1200)); // Fake delay
        return {
            imageUrl: `https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=2070`, // Placeholder 2
            provider: 'gemini',
            model: 'imagen-2'
        }
    }
}


// Helper functions for text completion
async function getGeminiCompletion(prompt: string, model: AiModel) {
  const gemini = geminiClient.getGenerativeModel({ model: model === 'gemini-1.5-pro' ? 'gemini-1.5-pro-latest' : 'gemini-1.5-flash-latest' });
  const result = await gemini.generateContent(prompt);
  const responseText = result.response.text();
  const cleanedJson = responseText.replace(/```json|```/g, '').trim();
  return JSON.parse(cleanedJson);
}

async function getOpenAICompletion(prompt: string, model: AiModel) {
  const completion = await openaiClient.chat.completions.create({
    model: model, // e.g., 'gpt-4o'
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: "json_object" }, // Enforce JSON output
  });
  const responseText = completion.choices[0].message.content;
  if (!responseText) {
    throw new Error('OpenAI returned an empty response.');
  }
  return JSON.parse(responseText);
}
