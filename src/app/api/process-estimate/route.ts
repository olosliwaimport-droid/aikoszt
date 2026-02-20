import { NextRequest, NextResponse } from 'next/server';
import { getSmartResponse } from '@/lib/ai-providers';
const pdf = require('pdf-parse');
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const pdfData = await pdf(fileBuffer);
    const documentText = pdfData.text;

    if (!documentText.trim()) {
      return NextResponse.json({ error: 'The PDF is empty or contains no text.' }, { status: 400 });
    }

    const parsingPrompt = `
      ANALYZE the following cost estimate text extracted from a PDF.
      TEXT: \"${documentText}\"

      TASK: Extract a detailed list of items. For each item, you MUST identify:
      1.  **pos**: The position number (e.g., '1.1', '2a').
      2.  **description**: The full description of the work.
      3.  **unit**: The unit of measurement (e.g., 'm2', 'szt.', 'kg').
      4.  **quantity**: The numerical quantity.
      5.  **price**: The unit price.
      6.  **total**: The total value for the item (quantity * price).
      7.  **workmanship** (Robocizna 'R'): The estimated labor cost component of the price.
      8.  **materials** (Materiały 'M'): The estimated material cost component of the price.
      9.  **equipment** (Sprzęt 'S'): The estimated equipment cost component of the price.

      RULES:
      - RETURN ONLY a valid JSON object in the format: { "items": [...] }.
      - The 'items' key must contain an array of objects, where each object is a line item from the estimate.
      - **CRITICAL**: If the R, M, or S values are not explicitly mentioned for an item, you MUST estimate them based on the item's description. The sum of workmanship, materials, and equipment should ideally equal the item's total price. If estimation is impossible, set the missing value(s) to 0.
      - All numerical fields (quantity, price, total, workmanship, materials, equipment) MUST be numbers, not strings. Use 0 if a value is not found or cannot be estimated.
      - If the document is not a cost estimate, return an empty array: { "items": [] }.
    `;

    const smartResponse = await getSmartResponse(parsingPrompt, 'gemini');

    let items = smartResponse.data.items || [];
    items = items.map((item: any) => ({ ...item, id: uuidv4() }));

    return NextResponse.json({
      data: {
        items,
        processedBy: {
          provider: smartResponse.provider,
          model: smartResponse.model,
        },
      },
    });

  } catch (error: any) {
    console.error("Error in process-estimate API:", error);
    return NextResponse.json({ error: error.message || 'Failed to process file with AI' }, { status: 500 });
  }
}
