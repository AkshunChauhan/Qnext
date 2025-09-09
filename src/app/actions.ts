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
  
  // Here you would typically save the question to a database.
  // Since we are moving towards a database-driven approach,
  // we'll update this later to save to Firestore.
  
  console.log("New question submitted:", { question, email });

  return {
    question,
    email,
    category: "General Inquiry",
  };
}
