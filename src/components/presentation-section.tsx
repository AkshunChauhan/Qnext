import type { Presentation } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { QRCode } from "@/components/qr-code";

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
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="md:col-span-2 flex flex-col gap-4">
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
        <div className="flex flex-col items-center justify-center gap-2">
          <QRCode />
          <p className="text-xs text-muted-foreground text-center">Scan to view on your device</p>
        </div>
      </CardContent>
    </Card>
  );
}
