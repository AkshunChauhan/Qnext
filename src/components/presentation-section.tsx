import type { Presentation } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface PresentationSectionProps {
  data: Presentation;
}

export function PresentationSection({ data }: PresentationSectionProps) {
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
        </div>
      </CardContent>
    </Card>
  );
}
