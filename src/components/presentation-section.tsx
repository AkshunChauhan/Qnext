import type { Presentation, TeamLogin } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface PresentationSectionProps {
  data: Presentation;
  teamLogin: TeamLogin | null;
}

export function PresentationSection({ data, teamLogin }: PresentationSectionProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="font-headline text-3xl md:text-4xl">{data.title}</CardTitle>
        {data.description && <CardDescription className="text-base">{data.description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
            <p className="text-base text-muted-foreground">
                Thank you for participating! You can get more information about the presenters below and ask real-time questions.
            </p>
            {data.fileUrl && (
              <Button asChild className="w-full sm:w-auto">
                  <a href={data.fileUrl} target="_blank" rel="noopener noreferrer">
                      <Download className="mr-2 h-4 w-4" />
                      Download Presentation
                  </a>
              </Button>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
