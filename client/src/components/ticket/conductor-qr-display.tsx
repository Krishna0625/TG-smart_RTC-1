import React from 'react';
import QRCode from "react-qr-code";

interface ConductorQRDisplayProps {
  type: "ticket" | "pass";
  onClose: () => void;
}

export function ConductorQRDisplay({ type, onClose }: ConductorQRDisplayProps) {
  // Generate test QR values based on type
  const qrValue = type === "pass" 
    ? "TGRTC-PASS-123456" 
    : "TGRTC-TCKT-789012";
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="bg-white p-6 rounded-lg max-w-md w-full space-y-4 text-center" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-semibold">
          {type === "pass" ? "Smart Pass" : "Ticket"} QR Code for Demo
        </h2>
        
        <p className="text-sm text-gray-500 mb-4">
          Scan this QR code using the scanner tool to test verification
        </p>
        
        <div className="flex justify-center">
          <div className="bg-white p-4 rounded-lg border-2 border-dashed border-gray-300">
            <QRCode
              value={qrValue}
              size={200}
              level="H"
            />
          </div>
        </div>
        
        <div className="pt-2 pb-4">
          <span className="font-medium">Code Value:</span> {qrValue}
        </div>
        
        <button 
          className="mt-6 w-full py-2 px-4 bg-primary/10 hover:bg-primary/20 text-primary font-medium rounded-md transition-colors"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}