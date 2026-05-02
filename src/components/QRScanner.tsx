import React, { useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (errorMessage: string) => void;
}

export default function QRScanner({ onScanSuccess, onScanError }: QRScannerProps) {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scanner.render(onScanSuccess, (err) => {
      if (onScanError) onScanError(err);
    });

    return () => {
      scanner.clear().catch(error => {
        console.error("Failed to clear scanner: ", error);
      });
    };
  }, [onScanSuccess, onScanError]);

  return (
    <div className="w-full max-w-sm mx-auto overflow-hidden rounded-3xl border-4 border-purple-100 shadow-inner bg-black aspect-square bg-gray-900 flex items-center justify-center relative">
      <div id="qr-reader" className="w-full h-full"></div>
      <div className="absolute inset-0 pointer-events-none border-[40px] border-black/20"></div>
    </div>
  );
}
