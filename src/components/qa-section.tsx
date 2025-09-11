'use client';

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { QAConfig, Question } from "@/lib/types";
import { submitQuestion } from "@/app/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Loader2, MessageCircleQuestion, Send } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface QaSectionProps {
  data: QAConfig;
  presentationId: string;
}

const formSchema = z.object({
  question: z.string().min(10, "Question must be at least 10 characters long."),
  email: z.string().email("Please provide a valid email address.").optional().or(z.literal('')),
});

type FormData = z.infer<typeof formSchema>;

function formatQuestionTimestamp(timestamp: any): string {
  if (!timestamp) return 'Just now';
  let date: Date;
  if (timestamp.toDate) {
    date = timestamp.toDate();
  } else if (timestamp instanceof Date) {
    date = timestamp;
  } else if (typeof timestamp === 'string' || typeof timestamp === 'number') {
    date = new Date(timestamp);
  } else {
    return 'Invalid date';
  }
  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 10) return "Just now";
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + "y ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + "mo ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + "d ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + "h ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + "m ago";
  return Math.floor(seconds) + "s ago";
}

const emailToColor = (email: string) => {
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
      hash = email.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = [
      '#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5',
      '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50',
      '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800',
      '#ff5722',
    ];
    return colors[Math.abs(hash) % colors.length];
};

const getInitials = (email: string) => {
    return email?.charAt(0).toUpperCase() || 'A';
}

export function QaSection({ data, presentationId }: QaSectionProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const { toast } = useToast();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLocked, setIsLocked] = useState(true);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { question: "", email: "" },
  });

  useEffect(() => {
    const q = query(collection(db, 'presentations', presentationId, 'questions'), orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetchedQuestions: Question[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        fetchedQuestions.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        } as Question);
      });
      setQuestions(fetchedQuestions);
    });

    const savedEmail = localStorage.getItem("qnext_user_email");
    if (savedEmail) {
      setUserEmail(savedEmail);
      form.setValue("email", savedEmail);
    }

    return () => unsubscribe();
  }, [presentationId, form]);

  async function onSubmit(values: FormData) {
    const emailToSubmit = userEmail || values.email;

    if (!emailToSubmit) {
      form.setError("email", { type: "manual", message: "Please provide your email for the first question." });
      return;
    }

    setIsSubmitting(true);

    if (!userEmail && values.email) {
      localStorage.setItem("qnext_user_email", values.email);
      setUserEmail(values.email);
    }

    form.reset({ question: "", email: userEmail || "" });

    try {
      const result = await submitQuestion({ ...values, email: emailToSubmit, presentationId });
      if (!result.success) {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error("Failed to submit question:", error);
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "Something went wrong. Please refresh and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const showLocker = questions.length === 0 && isLocked;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-3xl md:text-4xl flex items-center gap-2">
          <MessageCircleQuestion className="h-8 w-8 text-primary" />
          {data.title}
        </CardTitle>
        <CardDescription className="text-base">{data.description}</CardDescription>
      </CardHeader>
      <CardContent className="relative">
        {showLocker && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
            <Button onClick={() => setIsLocked(false)} size="lg">Participate in Q&A</Button>
          </div>
        )}
        <div className={cn({ 'blur-sm pointer-events-none': showLocker })}>
            <div className="h-[450px] overflow-y-auto space-y-6 pr-4 pb-4 border rounded-lg">
              <AnimatePresence initial={false}>
                {questions.map((q, index) => (
                  <motion.div
                    key={q.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                    transition={{ type: "spring", stiffness: 300, damping: 30, delay: index * 0.05 }}
                    className="flex items-start gap-3"
                  >
                    <Avatar>
                        <AvatarFallback style={{ backgroundColor: emailToColor(q.email || '') }}>
                            <span className="text-white font-bold">{getInitials(q.email)}</span>
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="px-4 py-3 rounded-lg bg-muted text-foreground">
                        <p className="font-medium leading-relaxed">{q.question}</p>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1.5 px-1 flex justify-between">
                        <span>{q.email}</span>
                        <span>{formatQuestionTimestamp(q.createdAt)}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <Separator className="my-6" />

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="question"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea placeholder="Type your question here..." {...field} className="text-base" rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex flex-col sm:flex-row gap-4">
                  {!userEmail && (
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input type="email" placeholder="Your email for context" {...field} className="text-base" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                  )}
                  <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    Send Question
                  </Button>
                </div>
              </form>
            </Form>
        </div>
      </CardContent>
    </Card>
  );
}

export function QaSectionSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-1/4 mb-2" />
        <Skeleton className="h-4 w-3/4" />
      </CardHeader>
      <CardContent>
        <div className="h-[450px] overflow-y-auto space-y-6 pr-4 pb-4 border rounded-lg">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-start gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-12 w-full" />
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
        <Separator className="my-6" />
        <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <div className="flex gap-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-1/3" />
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
