'use client';

import Link from 'next/link';

export function CommonFooter() {
  return (
    <footer className="py-4 px-4 sm:px-6 bg-card border-t">
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-sm text-muted-foreground text-center md:text-left">
          &copy; {new Date().getFullYear()} Qnexts by Akshun Chauhan
        </div>

        <div className="flex items-center gap-4 text-xs">
          <Link href="/legal" className="hover:text-primary transition-colors">Terms of Service</Link>
          <span>&bull;</span>
          <Link href="/legal" className="hover:text-primary transition-colors">Privacy Policy</Link>
        </div>
      </div>
    </footer>
  );
}
