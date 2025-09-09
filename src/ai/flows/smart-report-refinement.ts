'use server';

/**
 * @fileOverview An AI agent that refines a drafted report by suggesting improvements to address ambiguities or missing information.
 *
 * - refineReport - A function that refines the report draft.
 * - RefineReportInput - The input type for the refineReport function.
 * - RefineReportOutput - The return type for the refineReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineReportInputSchema = z.object({
  reportDraft: z
    .string()
    .describe('The drafted report that needs to be reviewed and refined.'),
});
export type RefineReportInput = z.infer<typeof RefineReportInputSchema>;

const RefineReportOutputSchema = z.object({
  refinedReport: z
    .string()
    .describe(
      'The refined report with suggestions to address ambiguities or missing information.'
    ),
});
export type RefineReportOutput = z.infer<typeof RefineReportOutputSchema>;

export async function refineReport(input: RefineReportInput): Promise<RefineReportOutput> {
  return refineReportFlow(input);
}

const refineReportPrompt = ai.definePrompt({
  name: 'refineReportPrompt',
  input: {schema: RefineReportInputSchema},
  output: {schema: RefineReportOutputSchema},
  prompt: `You are an AI assistant that reviews drafted reports and provides suggestions to improve clarity and address any ambiguities or missing information.

  Review the following report draft and provide a refined version with clear suggestions:

  Report Draft:
  {{reportDraft}}`,
});

const refineReportFlow = ai.defineFlow(
  {
    name: 'refineReportFlow',
    inputSchema: RefineReportInputSchema,
    outputSchema: RefineReportOutputSchema,
  },
  async input => {
    const {output} = await refineReportPrompt(input);
    return output!;
  }
);
