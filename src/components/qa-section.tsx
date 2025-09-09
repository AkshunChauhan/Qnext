"use client";

import { useState, useOptimistic, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { QAConfig, Question } from "@/lib/types";
import { submitQuestion } from "@/app/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface QaSectionProps {
  data: QAConfig;
  submittedQuestions: Question[];
  presentationId: string;
}

const formSchema = z.object({
  question: z.string().min(10, "Question must be at least 10 characters long."),
  email: z.string().email("Please provide a valid email address."),
});

type FormData = z.infer<typeof formSchema>;

export function QaSection({ data, submittedQuestions, presentationId }: QaSectionProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const [optimisticQuestions, addOptimisticQuestion] = useOptimistic<Question[], Question>(
     // Ensure submittedQuestions is always an array
    (submittedQuestions || []).sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)),
    (state, newQuestion) => [newQuestion, ...state]
  );
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      question: "",
      email: "",
    },
  });

  async function onSubmit(values: FormData) {
    setIsSubmitting(true);
    
    const newQuestion: Question = {
        id: Math.random().toString(), // temporary id
        question: values.question,
        email: values.email,
        category: "Categorizing...",
        createdAt: new Date(),
    };
    
    addOptimisticQuestion(newQuestion);
    form.reset();

    try {
      const result = await submitQuestion({...values, presentationId});
      if (result.success) {
        toast({
          title: "Question Submitted!",
          description: "We've received your question and it's now visible below.",
        });
      } else {
         throw new Error(result.message);
      }
    } catch (error) {
      console.error("Failed to submit question:", error);
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "Something went wrong. Please refresh and try again.",
      });
      // Note: Reverting optimistic update might be complex due to server-side state.
      // The simplest approach is to rely on revalidation or a page refresh.
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-3xl md:text-4xl">{data.title}</CardTitle>
        <CardDescription className="text-base">{data.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="question"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Question</FormLabel>
                  <FormControl>
                    <Textarea placeholder="What would you like to know?" {...field} className="text-base"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="name@example.com" {...field} className="text-base"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Question
            </Button>
          </form>
        </Form>

        {(optimisticQuestions?.length ?? 0) > 0 && (
          <div className="mt-8">
            <Separator className="my-6" />
            <h3 className="text-xl font-semibold mb-4">Submitted Questions</h3>
            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {optimisticQuestions.map((q, index) => (
                   <motion.div
                    key={q.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                      delay: index * 0.05
                    }}
                    className="p-4 rounded-lg border bg-card"
                  >
                    <p className="font-medium text-foreground">{q.question}</p>
                    <Badge 
                      variant={q.category === "Categorizing..." ? "outline" : "secondary"} 
                      className="mt-2"
                    >
                      {q.category === "Categorizing..." && <Loader2 className="mr-1 h-3 w-3 animate-spin"/>}
                      {q.category}
                    </Badge>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
