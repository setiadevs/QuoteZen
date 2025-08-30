// This is a server-side file.
'use server';

/**
 * @fileOverview Filters inspirational quotes based on keywords using an LLM.
 *
 * - filterInspirationalQuotes - A function that filters quotes based on keywords.
 * - FilterInspirationalQuotesInput - The input type for the filterInspirationalQuotes function.
 * - FilterInspirationalQuotesOutput - The return type for the filterInspirationalQuotes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FilterInspirationalQuotesInputSchema = z.object({
  quote: z.string().describe('The quote to be filtered.'),
});
export type FilterInspirationalQuotesInput = z.infer<typeof FilterInspirationalQuotesInputSchema>;

const FilterInspirationalQuotesOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the quote aligns with inspirational themes.'),
});
export type FilterInspirationalQuotesOutput = z.infer<typeof FilterInspirationalQuotesOutputSchema>;

export async function filterInspirationalQuotes(input: FilterInspirationalQuotesInput): Promise<FilterInspirationalQuotesOutput> {
  return filterInspirationalQuotesFlow(input);
}

const filterInspirationalQuotesPrompt = ai.definePrompt({
  name: 'filterInspirationalQuotesPrompt',
  input: {schema: FilterInspirationalQuotesInputSchema},
  output: {schema: FilterInspirationalQuotesOutputSchema},
  prompt: `You are a helpful AI assistant that determines whether a quote aligns with inspirational themes.

  Quote: {{{quote}}}

  Determine if the quote is inspirational. Return a JSON object with a single field called isValid, which is a boolean.
`,
});

const filterInspirationalQuotesFlow = ai.defineFlow(
  {
    name: 'filterInspirationalQuotesFlow',
    inputSchema: FilterInspirationalQuotesInputSchema,
    outputSchema: FilterInspirationalQuotesOutputSchema,
  },
  async input => {
    const {output} = await filterInspirationalQuotesPrompt(input);
    return output!;
  }
);
