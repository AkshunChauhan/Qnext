'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Send, ThumbsUp, Info } from 'lucide-react';

const MAX_FEEDBACK_LENGTH = 500;

export function FeedbackSection() {
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if feedback has already been submitted in this session
    const hasSubmitted = localStorage.getItem('qnext_feedback_submitted');
    if (hasSubmitted === 'true') {
      setSubmitted(true);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback.trim().length < 10) {
        toast({ variant: 'destructive', title: 'Too Short', description: 'Please provide at least 10 characters of feedback.' });
        return;
    }
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'feedback'), {
        feedback: feedback,
        submittedAt: serverTimestamp(),
        source: 'Marketing Page',
      });
      // Mark as submitted in local storage to prevent duplicate submissions
      localStorage.setItem('qnext_feedback_submitted', 'true');
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting feedback: ', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Something went wrong. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
        <section id="feedback" className="py-20 sm:py-24 bg-background">
            <div className="container mx-auto px-4 text-center">
                 <div className="p-8 border rounded-lg max-w-2xl mx-auto flex flex-col items-center gap-4">
                    <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full">
                         <ThumbsUp className="h-8 w-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="text-2xl font-bold">Thank You!</h3>
                    <p className="text-muted-foreground">Your feedback has been received. We appreciate you taking the time to help us improve.</p>
                </div>
            </div>
        </section>
    );
  }

  return (
    <section id="feedback" className="py-20 sm:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
            <h3 className="text-3xl sm:text-4xl font-bold tracking-tight">Share Your Thoughts</h3>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">Have a feature request, a suggestion, or a bug to report? Let us know!</p>
        </div>
        <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-2">
                 <div className="relative">
                    <Textarea
                        placeholder="I think Qnexts would be even better if..."
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        rows={5}
                        maxLength={MAX_FEEDBACK_LENGTH}
                        className="text-base pr-20"
                    />
                    <p className="absolute bottom-2 right-3 text-xs text-muted-foreground">
                        {feedback.length}/{MAX_FEEDBACK_LENGTH}
                    </p>
                </div>
                <div className="pt-2">
                    <Button size="lg" type="submit" disabled={isSubmitting || feedback.trim().length < 10} className="w-full sm:w-auto">
                        {isSubmitting ? 'Submitting...' : 'Share Your Thoughts'}
                        <Send className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            </form>
             <div className="mt-8 border-l-4 border-primary/50 bg-muted/50 p-4 rounded-r-lg">
              <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    <Info className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                      <p className="text-sm text-muted-foreground">
                      This application might have bugs. If you plan to use it for a presentation or a critical event, please send me an email beforehand so I can ensure nothing is updated during that time and verify that the application is functioning properly.
                      </p>
                  </div>
              </div>
            </div>
        </div>
      </div>
    </section>
  );
}
