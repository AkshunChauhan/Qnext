import { Button } from "@/components/ui/button";
import { Send, AlertTriangle } from "lucide-react";
import Link from "next/link";

export function FeedbackSection() {
  return (
    <section id="feedback" className="py-20 sm:py-24 bg-card/50">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto">
          <h3 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Feedback & Suggestions</h3>
          <p className="text-lg text-muted-foreground mb-8">
            Have an idea for a new feature, or found a bug? I'd love to hear from you! Your feedback is crucial in making Qnext better for everyone.
          </p>
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-md mb-8">
            <div className="flex">
                <div className="py-1">
                    <AlertTriangle className="h-5 w-5 text-yellow-500 mr-3"/>
                </div>
            </div>
                <div>
                    <p className="font-bold">Under Development</p>
                    <p className="text-sm">This application is a work in progress. If you plan to use it for an event, please email me so I can ensure it remains stable for you.</p>
                </div>
           </div>
          <Button size="lg" asChild>
            <Link href="mailto:akshunchauhan099@gmail.com?subject=Qnext%20Feedback">
              <Send className="mr-2 h-4 w-4" /> Share Your Thoughts
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
