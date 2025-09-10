"use server";

import { z } from "zod";
import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import type { Question } from "@/lib/types";

const formSchema = z.object({
  question: z.string().min(10, "Question must be at least 10 characters long."),
  email: z.string().email("Please provide a valid email address."),
  presentationId: z.string().min(1, "Presentation ID is required."),
});

type FormData = z.infer<typeof formSchema>;

export async function submitQuestion(values: FormData) {
  const validatedFields = formSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Invalid form data.",
    };
  }

  const { question, email, presentationId } = validatedFields.data;

  try {
    const questionsColRef = collection(db, "presentations", presentationId, "questions");
    await addDoc(questionsColRef, {
      question,
      email,
      createdAt: serverTimestamp(),
    });

    revalidatePath(`/?presentation=${presentationId}`);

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

export async function getQuestions(presentationId: string): Promise<Question[]> {
    const questionsQuery = query(collection(db, 'presentations', presentationId, 'questions'), orderBy('createdAt', 'desc'));
    const questionsSnap = await getDocs(questionsQuery);
    return questionsSnap.docs.map(d => {
        const data = d.data();
        return {
        id: d.id,
        ...data,
        createdAt: data.createdAt.toDate().toISOString(),
        } as Question;
    });
}
