"use server";

import { z } from "zod";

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

  // The AI categorization has been removed as requested.
  // You can add it back or implement other logic here.
  
  return {
    question,
    email,
    category: "General Inquiry",
  };
}
