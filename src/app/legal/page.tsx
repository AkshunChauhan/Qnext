import { promises as fs } from 'fs';
import path from 'path';
import { remark } from 'remark';
import html from 'remark-html';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LegalTabs } from '@/components/legal-tabs';

async function getMarkdownContent(filePath: string): Promise<string> {
  try {
    const fullPath = path.join(process.cwd(), filePath);
    const fileContents = await fs.readFile(fullPath, 'utf8');
    const processedContent = await remark().use(html).process(fileContents);
    return processedContent.toString();
  } catch (error) {
    console.error(`Error reading or parsing markdown file: ${filePath}`, error);
    return '<p>Error loading content. Please try again later.</p>';
  }
}

export default async function LegalPage() {
  const termsPath = 'docs/terms-of-service.md';
  const privacyPath = 'docs/privacy-policy.md';

  const [termsContent, privacyContent] = await Promise.all([
    getMarkdownContent(termsPath),
    getMarkdownContent(privacyPath),
  ]);

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="py-3 px-4 sm:px-6 bg-card border-b sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between">
          <Button variant="outline" size="icon" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-xl font-bold">Legal Documents</h1>
          <div className="w-10"></div>
        </div>
      </header>
      <main className="flex-1 p-4 sm:p-6">
        <div className="container mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Terms of Service and Privacy Policy</CardTitle>
            </CardHeader>
            <CardContent>
              <LegalTabs termsContent={termsContent} privacyContent={privacyContent} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
