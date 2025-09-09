"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import type { QAConfig, SubmittedQuestion } from "@/lib/types";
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

interface QaSectionProps {
  data: QAConfig;
}

const formSchema = z.object({
  question: z.string().min(10, "Question must be at least 10 characters long."),
  email: z.string().email("Please provide a valid email address."),
});

type FormData = z.infer<typeof formSchema>;

export function QaSection({ data }: QaSectionProps) {
  const [submittedQuestions, setSubmittedQuestions] = useState<SubmittedQuestion[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      question: "",
      email: "",
    },
  });

  async function onSubmit(values: FormData) {
    setIsSubmitting(true);
    try {
      const result = await submitQuestion(values);
      if (result) {
        setSubmittedQuestions(prev => [result, ...prev]);
        form.reset();
        toast({
          title: "Question Submitted!",
          description: "We've received your question and will get back to you shortly.",
        });
      }
    } catch (error) {
      console.error("Failed to submit question:", error);
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-3xl">{data.title}</CardTitle>
        <CardDescription>{data.description}</CardDescription>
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
                    <Textarea placeholder="What would you like to know?" {...field} />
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
                    <Input type="email" placeholder="name@example.com" {...field} />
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

        {submittedQuestions.length > 0 && (
          <div className="mt-8">
            <Separator className="my-6" />
            <h3 className="text-lg font-semibold mb-4">Submitted Questions</h3>
            <div className="space-y-4">
              {submittedQuestions.map((q, index) => (
                <div key={index} className="p-4 rounded-lg border bg-accent/50">
                  <p className="font-medium text-foreground">{q.question}</p>
                  <Badge variant="secondary" className="mt-2">{q.category}</Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
