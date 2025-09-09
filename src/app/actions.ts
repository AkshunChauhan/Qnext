"use server";

import { z } from "zod";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { categorizeQuestion } from "@/ai/flows/categorize-questions";


const formSchema = z.object({
  question: z.string().min(10, "Question must be at least 10 characters long."),
  email: z.string().email("Please provide a valid email address."),
  presentationId: z.string().min(1, "Presentation ID is required."),
});

type FormData = z.infer<typeof formSchema>;

export async function submitQuestion(values: FormData) {
  const validatedFields = formSchema.safeParse(values);

  if (!validatedFields.success) {
    throw new Error("Invalid form data.");
  }

  const { question, email, presentationId } = validatedFields.data;

  try {
    const questionsColRef = collection(db, "presentations", presentationId, "questions");
    const docRef = await addDoc(questionsColRef, {
      question,
      email,
      category: "General Inquiry", // Default category
      createdAt: serverTimestamp(),
    });

    revalidatePath(`/?presentation=${presentationId}`);
    
    // Asynchronously categorize the question without blocking the response
    categorizeQuestion({ question }).then(async (result) => {
        if(result.category) {
            await updateDoc(docRef, { category: result.category });
            revalidatePath(`/?presentation=${presentationId}`);
        }
    }).catch(error => {
        // Log the error but don't fail the submission
        console.error("AI categorization failed:", error);
    });


    return {
      success: true,
      message: "Question submitted successfully!",
    };
  } catch (error) {
    console.error("Error submitting question:", error);
    return {
      success: false,
      message: "Failed to submit question.",
    };
  }
}
