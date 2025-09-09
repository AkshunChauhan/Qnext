'use server';

/**
 * @fileOverview Categorizes user questions using AI to help presenters understand the main topics.
 *
 * - categorizeQuestion - A function that categorizes a question.
 * - CategorizeQuestionInput - The input type for the categorizeQuestion function.
 * - CategorizeQuestionOutput - The return type for the categorizeQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeQuestionInputSchema = z.object({
  question: z.string().describe('The question to categorize.'),
});
export type CategorizeQuestionInput = z.infer<typeof CategorizeQuestionInputSchema>;

const CategorizeQuestionOutputSchema = z.object({
  category: z.string().describe('The category of the question.'),
});
export type CategorizeQuestionOutput = z.infer<typeof CategorizeQuestionOutputSchema>;

export async function categorizeQuestion(input: CategorizeQuestionInput): Promise<CategorizeQuestionOutput> {
  return categorizeQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'categorizeQuestionPrompt',
  input: {schema: CategorizeQuestionInputSchema},
  output: {schema: CategorizeQuestionOutputSchema},
  prompt: `You are an expert at categorizing questions.

  Given the following question, determine its category.

  Question: {{{question}}}

  Category:`,
});

const categorizeQuestionFlow = ai.defineFlow(
  {
    name: 'categorizeQuestionFlow',
    inputSchema: CategorizeQuestionInputSchema,
    outputSchema: CategorizeQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
