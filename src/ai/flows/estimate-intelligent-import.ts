'use server';
/**
 * @fileOverview This file implements a Genkit flow for intelligently importing construction estimate documents.
 *
 * - estimateIntelligentImport - A function that processes construction estimate documents (PDF, Excel, ATH)
 *                               to extract key line item details using generative AI.
 * - EstimateIntelligentImportInput - The input type for the estimateIntelligentImport function.
 * - EstimateIntelligentImportOutput - The return type for the estimateIntelligentImport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EstimateIntelligentImportInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "The construction estimate document as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'. Supported formats include PDF, Excel, and ATH."
    ),
  documentContentType: z
    .string()
    .describe('The MIME type of the document (e.g., application/pdf, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet).'),
});
export type EstimateIntelligentImportInput = z.infer<typeof EstimateIntelligentImportInputSchema>;

const EstimateLineItemSchema = z.object({
  lp: z.string().describe('The Line Position or unique identifier for the estimate item.').optional(),
  basis: z.string().describe('The basis or category of the estimate, such as Material, Labor, or Subcontractor.').optional(),
  description: z.string().describe('A detailed description of the estimate item or work.').optional(),
  unit: z.string().describe('The unit of measurement for the item (e.g., SF, EA, LS, HR).').optional(),
  quantity: z.number().describe('The numerical quantity of the item.').optional(),
  unitPrice: z.number().describe('The cost per unit of the item.').optional(),
  value: z.number().describe('The total value for the line item (Quantity * Unit Price).').optional(),
});

const EstimateIntelligentImportOutputSchema = z.array(EstimateLineItemSchema).describe('An array of extracted estimate line items.');
export type EstimateIntelligentImportOutput = z.infer<typeof EstimateIntelligentImportOutputSchema>;

export async function estimateIntelligentImport(input: EstimateIntelligentImportInput): Promise<EstimateIntelligentImportOutput> {
  return estimateIntelligentImportFlow(input);
}

const estimateIntelligentImportPrompt = ai.definePrompt({
  name: 'estimateIntelligentImportPrompt',
  input: { schema: EstimateIntelligentImportInputSchema },
  output: { schema: EstimateIntelligentImportOutputSchema },
  prompt: `You are an expert construction estimator assistant. Your task is to extract detailed line items from the provided construction estimate document.

Extract the following details for each line item:
- Line Position (Lp): The unique identifier or number for the line item.
- Basis: The basis or category of the estimate (e.g., "Material", "Labor", "Subcontractor").
- Description: A detailed description of the item or work.
- Unit: The unit of measurement (e.g., "SF", "EA", "LS", "HR").
- Quantity: The numerical quantity of the item.
- Unit Price: The cost per unit of the item.
- Value: The total value for the line item (Quantity * Unit Price).

The document can be in PDF, Excel, or ATH format. Carefully analyze the document content.
Return the extracted data as a JSON array of objects, where each object has the keys 'lp', 'basis', 'description', 'unit', 'quantity', 'unitPrice', and 'value'. Ensure 'quantity', 'unitPrice', and 'value' are numerical values. If a field is not found or applicable, omit it.

Document: {{media url=documentDataUri contentType=documentContentType}}`,
});

const estimateIntelligentImportFlow = ai.defineFlow(
  {
    name: 'estimateIntelligentImportFlow',
    inputSchema: EstimateIntelligentImportInputSchema,
    outputSchema: EstimateIntelligentImportOutputSchema,
  },
  async (input) => {
    const { output } = await estimateIntelligentImportPrompt(input);
    return output!;
  }
);
