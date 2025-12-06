'use server';
/**
 * @fileOverview A data lineage report generator AI agent.
 *
 * - generateDataLineageReport - A function that handles the generation of data lineage reports.
 * - GenerateDataLineageReportInput - The input type for the generateDataLineageReport function.
 * - GenerateDataLineageReportOutput - The return type for the generateDataLineageReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDataLineageReportInputSchema = z.object({
  reportFormat: z.enum(['Excel', 'Word']).describe('The format of the report to generate (Excel or Word).'),
  dataLineageQuery: z.string().describe('A query describing the data lineage to include in the report.'),
});
export type GenerateDataLineageReportInput = z.infer<typeof GenerateDataLineageReportInputSchema>;

const GenerateDataLineageReportOutputSchema = z.object({
  report: z.string().describe('The generated data lineage report in the requested format.'),
});
export type GenerateDataLineageReportOutput = z.infer<typeof GenerateDataLineageReportOutputSchema>;

export async function generateDataLineageReport(input: GenerateDataLineageReportInput): Promise<GenerateDataLineageReportOutput> {
  return generateDataLineageReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDataLineageReportPrompt',
  input: {schema: GenerateDataLineageReportInputSchema},
  output: {schema: GenerateDataLineageReportOutputSchema},
  prompt: `You are a data lineage report generator. You will generate a data lineage report in the requested format ({{{reportFormat}}}) based on the following data lineage query: {{{dataLineageQuery}}}.\n\nEnsure the report is well-formatted and easy to understand for compliance purposes.\n\nOutput the complete report.`,
});

const generateDataLineageReportFlow = ai.defineFlow(
  {
    name: 'generateDataLineageReportFlow',
    inputSchema: GenerateDataLineageReportInputSchema,
    outputSchema: GenerateDataLineageReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
