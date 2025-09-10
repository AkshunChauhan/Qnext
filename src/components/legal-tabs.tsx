'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface LegalTabsProps {
  termsContent: string;
  privacyContent: string;
}

export function LegalTabs({ termsContent, privacyContent }: LegalTabsProps) {
  return (
    <Tabs defaultValue="terms">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="terms">Terms of Service</TabsTrigger>
        <TabsTrigger value="privacy">Privacy Policy</TabsTrigger>
      </TabsList>
      <TabsContent value="terms">
        <div
          className="prose dark:prose-invert max-w-none py-4 px-2 sm:px-4 prose-h1:text-2xl prose-h1:font-bold prose-h2:text-xl prose-h2:font-semibold"
          dangerouslySetInnerHTML={{ __html: termsContent }}
        />
      </TabsContent>
      <TabsContent value="privacy">
        <div
          className="prose dark:prose-invert max-w-none py-4 px-2 sm:px-4 prose-h1:text-2xl prose-h1:font-bold prose-h2:text-xl prose-h2:font-semibold"
          dangerouslySetInnerHTML={{ __html: privacyContent }}
        />
      </TabsContent>
    </Tabs>
  );
}
