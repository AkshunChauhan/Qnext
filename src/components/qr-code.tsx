"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

export function QRCode() {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  if (!url) {
    return <Skeleton className="h-[150px] w-[150px] rounded-lg" />;
  }

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(url)}&qzone=1&format=svg`;

  return (
    <div className="p-2 bg-white rounded-lg shadow-md">
      <Image
        src={qrCodeUrl}
        alt="QR code for presentation"
        width={150}
        height={150}
        className="rounded-md"
        unoptimized // External URLs from APIs might not be optimizable
      />
    </div>
  );
}
