"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

export function QRCode() {
  const [url, setUrl] = useState<string | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);

  useEffect(() => {
    // Ensure this only runs on the client
    if (typeof window !== 'undefined') {
      const currentUrl = window.location.href;
      setUrl(currentUrl);
      const generatedQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(currentUrl)}&qzone=1&format=svg&bgcolor=f5f5f5&color=008080`;
      setQrCodeUrl(generatedQrUrl);
    }
  }, []);

  if (!qrCodeUrl) {
    return <Skeleton className="h-[150px] w-[150px] rounded-lg bg-gray-200" />;
  }

  return (
    <div className="p-2 bg-background rounded-lg shadow-md">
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
