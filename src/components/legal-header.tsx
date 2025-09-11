'use client';

import { BackButton } from '@/components/back-button';

export function LegalHeader() {
  return (
    <header className="py-3 px-4 sm:px-6 bg-card border-b sticky top-0 z-10">
      <div className="container mx-auto flex items-center justify-between">
        <BackButton />
        <h1 className="text-xl font-bold">Legal Documents</h1>
        <div className="w-10"></div>
      </div>
    </header>
  );
}
