"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";

export function QRCode() {
  const [url, setUrl] = useState<string | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Ensure this only runs on the client
    if (typeof window !== 'undefined') {
      const currentUrl = window.location.href;
      setUrl(currentUrl);
      // Use PNG for better download compatibility, increase size for quality
      const generatedQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(currentUrl)}&qzone=2&format=png&bgcolor=ffffff&color=0B0B0B`;
      setQrCodeUrl(generatedQrUrl);
      // Reset loading state to true each time a new QR code URL is generated
      setIsLoading(true);
    }
  }, []);

  const handleDownload = async () => {
    if (!qrCodeUrl || isLoading) return;
    try {
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = 'qnext-qrcode.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Failed to download QR code", error);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative p-2 bg-white rounded-lg shadow-md">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white rounded-lg z-10">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        )}
        {qrCodeUrl && (
          <Image
            src={qrCodeUrl}
            alt="QR code for presentation"
            width={256}
            height={256}
            className={`rounded-md transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
            onLoad={() => setIsLoading(false)}
            unoptimized // External URLs from APIs might not be optimizable
          />
        )}
      </div>
      <Button onClick={handleDownload} disabled={!qrCodeUrl || isLoading} className="w-full">
        <Download className="mr-2 h-4 w-4" />
        Download
      </Button>
    </div>
  );
}
