'use client';

import { useState, useEffect, useRef } from 'react';
import { Code2 } from 'lucide-react';

interface DynamicHeaderProps {
  title: string;
}

export function DynamicHeader({ title }: DynamicHeaderProps) {
  const [fontSize, setFontSize] = useState('1.125rem'); // Default: text-lg
  const containerRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);

  const MAX_TITLE_LENGTH = 70; // Max characters before truncating
  const truncatedTitle = title.length > MAX_TITLE_LENGTH 
    ? `${title.substring(0, MAX_TITLE_LENGTH)}...` 
    : title;

  useEffect(() => {
    const calculateFontSize = () => {
      if (containerRef.current && h1Ref.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const titleWidth = h1Ref.current.scrollWidth;

        if (titleWidth > containerWidth) {
          const newSize = (containerWidth / titleWidth) * parseFloat(fontSize);
          setFontSize(`${Math.max(newSize, 12)}px`); // Set a minimum font size
        }
      }
    };

    calculateFontSize();

    // Optional: Recalculate on window resize
    window.addEventListener('resize', calculateFontSize);
    return () => window.removeEventListener('resize', calculateFontSize);
  }, [title, fontSize]);

  return (
    <div ref={containerRef} className="flex items-center gap-3 flex-1 min-w-0">
      <Code2 className="h-6 w-6 text-primary flex-shrink-0" />
      <h1 
        ref={h1Ref}
        className="font-bold text-foreground whitespace-nowrap overflow-hidden"
        style={{ fontSize: fontSize }}
        title={title} // Show full title on hover
      >
        {truncatedTitle}
      </h1>
    </div>
  );
}
