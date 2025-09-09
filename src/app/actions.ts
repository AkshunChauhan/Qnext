"use server";

import { z } from "zod";
import { categorizeQuestion } from "@/ai/flows/categorize-questions";

const formSchema = z.object({
  question: z.string().min(10, "Question must be at least 10 characters long."),
  email: z.string().email("Please provide a valid email address."),
});

type FormData = z.infer<typeof formSchema>;

export async function submitQuestion(values: FormData) {
  const validatedFields = formSchema.safeParse(values);

  if (!validatedFields.success) {
    throw new Error("Invalid form data.");
  }

  const { question, email } = validatedFields.data;

  try {
    const { category } = await categorizeQuestion({ question });
    
    return {
      question,
      email,
      category,
    };
  } catch (error) {
    console.error("AI categorization failed:", error);
    // Fallback category if AI fails
    return {
      question,
      email,
      category: "General Inquiry",
    };
  }
}
