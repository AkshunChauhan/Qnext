import type { Presentation } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface PresentationSectionProps {
  data: Presentation;
}

export function PresentationSection({ data }: PresentationSectionProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">{data.title}</CardTitle>
        <CardDescription>{data.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Access the presentation slides directly.
          </p>
          <a href={data.fileUrl} download>
            <Button>
              <Download className="mr-2 h-4 w-4" />
              Download Presentation
            </Button>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
