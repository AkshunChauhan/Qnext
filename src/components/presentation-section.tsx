import type { Presentation } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileWarning } from "lucide-react";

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
      {data.fileUrl && (
        <CardContent>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              Access the presentation slides directly.
            </p>
            <a href={data.fileUrl} download target="_blank" rel="noopener noreferrer">
              <Button>
                <Download className="mr-2 h-4 w-4" />
                Download Presentation
              </Button>
            </a>
          </div>
        </CardContent>
      )}
       {!data.fileUrl && (
        <CardContent>
             <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
                <FileWarning className="h-6 w-6 text-muted-foreground"/>
                <p className="text-sm text-muted-foreground">
                    No presentation file has been uploaded for download.
                </p>
            </div>
        </CardContent>
      )}
    </Card>
  );
}
