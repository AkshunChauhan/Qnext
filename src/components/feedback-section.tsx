'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Bug, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function FeedbackSection() {
  const [issueDescription, setIssueDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<'success' | 'error' | null>(null);

  const handleBugSubmit = async () => {
    if (!issueDescription) return;
    setIsSubmitting(true);
    setSubmissionStatus(null);

    try {
      const response = await fetch('/api/bug-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description: issueDescription, url: window.location.href }),
      });

      if (response.ok) {
        setSubmissionStatus('success');
        setIssueDescription('');
      } else {
        setSubmissionStatus('error');
      }
    } catch (error) {
      setSubmissionStatus('error');
    }

    setIsSubmitting(false);
  };

  return (
    <section id="feedback" className="py-20 sm:py-24 bg-card/50">
      <div className="container mx-auto px-4 space-y-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl sm:text-4xl font-bold tracking-tight">Feedback & Issues</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground mb-8">
              This project was built in few hours, So there are bound to be some rough edges. Found a bug or have a suggestion? Let me know!
            </p>
            <Dialog onOpenChange={() => setSubmissionStatus(null)}>
                <DialogTrigger asChild>
                    <Button size="lg">
                        <Bug className="mr-2 h-4 w-4" />
                        Report an Issue
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Report an Issue</DialogTitle>
                        <DialogDescription>
                           Please describe the issue you found. Including the page where you found it and the steps to reproduce it is incredibly helpful.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <Label htmlFor="issue-description">Issue Description</Label>
                        <Textarea id="issue-description" value={issueDescription} onChange={(e) => setIssueDescription(e.target.value)} />
                    </div>
                    <DialogFooter>
                        <Button onClick={handleBugSubmit} disabled={isSubmitting}>
                            {isSubmitting ? 'Submitting...' : 'Submit'}
                        </Button>
                    </DialogFooter>
                    {submissionStatus === 'success' && <p className="text-sm text-green-500 mt-2 text-center">Thank you for your feedback!</p>}
                    {submissionStatus === 'error' && <p className="text-sm text-red-500 mt-2 text-center">Something went wrong. Please try again.</p>}
                </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <Card className="max-w-2xl mx-auto text-left bg-amber-50 border-t-4 border-amber-400 dark:bg-amber-950/30 dark:border-amber-500">
            <CardHeader className="flex flex-row items-center gap-3 pb-2">
                <AlertTriangle className="h-6 w-6 text-amber-500" />
                <CardTitle className="text-amber-900 dark:text-amber-300 !text-lg">A Friendly Heads-Up</CardTitle>
            </CardHeader>
            <CardContent className="text-amber-800 dark:text-amber-400">
                <p className="!text-base">
                    This is a hobby project built for fun. While I do my best to keep it running smoothly, it comes without guarantees. If you plan to use Qnext for an important live event, please{' '}
                    <a href="mailto:akshunchauhan099@gmail.com" className="font-semibold underline hover:text-amber-700 dark:hover:text-amber-200">
                        send me an email
                    </a>
                    . That way, I can make sure I don&apos;t accidentally take it down while you&apos;re presenting!
                </p>
            </CardContent>
        </Card>
      </div>
    </section>
  );
}
