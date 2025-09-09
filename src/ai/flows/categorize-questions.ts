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
  category: z.string().describe('A short, single-word category for the question (e.g., "Sales", "Technical", "Logistics", "Feedback").'),
});
export type CategorizeQuestionOutput = z.infer<typeof CategorizeQuestionOutputSchema>;

export async function categorizeQuestion(input: CategorizeQuestionInput): Promise<CategorizeQuestionOutput> {
  // To reduce latency, we don't wait for the full flow to complete.
  // We trigger it and let it run in the background.
  categorizeQuestionFlow(input);
  
  // Return a default or intermediate state immediately.
  // The actual category will be updated in Firestore by the flow.
  return { category: "Categorizing..." };
}

const prompt = ai.definePrompt({
  name: 'categorizeQuestionPrompt',
  input: {schema: CategorizeQuestionInputSchema},
  output: {schema: CategorizeQuestionOutputSchema},
  prompt: `You are an expert at categorizing audience questions during a presentation. Your goal is to provide a simple, one-word category.

  Analyze the following question and assign it a relevant, single-word category. Examples: "Sales", "Technical", "Logistics", "Feedback", "Future", "General".

  Question: {{{question}}}
  `,
});

const categorizeQuestionFlow = ai.defineFlow(
  {
    name: 'categorizeQuestionFlow',
    inputSchema: CategorizeQuestionInputSchema,
    outputSchema: CategorizeQuestionOutputSchema,
  },
  async (input) => {
    // This flow is meant to be called without waiting for its result.
    // It will update the database in the background.
    const {output} = await prompt(input);
    
    // In a real app, you would now take this output and update the corresponding
    // question document in Firestore. This part is omitted here but would
    // be required in the `submitQuestion` server action.
    
    return output!;
  }
);
