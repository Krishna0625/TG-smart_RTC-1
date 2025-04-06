import { useState, useRef } from "react";
import { Ticket as TicketType } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Download, Printer } from "lucide-react";
import QRCode from "react-qr-code";

interface QRModalProps {
  ticket: TicketType;
  onClose: () => void;
}

export function QRModal({ ticket, onClose }: QRModalProps) {
  const [open, setOpen] = useState(true);

  const handleClose = () => {
    setOpen(false);
    onClose();
  };

  // Format date for display
  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Get source and destination labels (capitalize first letter)
  const getLocationLabel = (location: string) => {
    return location.charAt(0).toUpperCase() + location.slice(1);
  };

  // Download ticket as image
  const downloadTicket = () => {
    const svgElement = document.getElementById("ticket-qr-code");
    if (svgElement) {
      // Create a canvas element
      const canvas = document.createElement("canvas");
      canvas.width = 200;
      canvas.height = 200;
      const ctx = canvas.getContext("2d");

      // Create an image from the SVG
      const img = new Image();
      const svgData = new XMLSerializer().serializeToString(svgElement);
      const svgBlob = new Blob([svgData], {
        type: "image/svg+xml;charset=utf-8",
      });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        // Draw the image on the canvas
        ctx?.drawImage(img, 0, 0);

        // Convert the canvas to PNG and download
        const pngUrl = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.download = `ticket-${ticket.ticketNumber}.png`;
        link.href = pngUrl;
        link.click();

        // Clean up
        URL.revokeObjectURL(url);
      };

      img.src = url;
    }
  };

  // Print ticket
  const printTicket = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Digital Ticket</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-full"
              onClick={handleClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="bg-gray-50 p-4 rounded-lg text-center mb-4">
          <div className="mx-auto w-48 h-48 mb-3 flex justify-center">
            <QRCode
              id="ticket-qr-code"
              value={`TGRTC-TKT-${ticket.ticketNumber}`}
              size={192}
              level="H"
              className="mx-auto"
            />
          </div>
          <p className="text-sm text-gray-500">
            Scan this QR code to verify ticket
          </p>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">Ticket Number</span>
            <span className="font-medium">#{ticket.ticketNumber}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">Journey</span>
            <span className="font-medium">
              {getLocationLabel(ticket.source)} →{" "}
              {getLocationLabel(ticket.destination)}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">Date & Time</span>
            <span className="font-medium">
              {formatDateTime(ticket.journeyDate)}
            </span>
          </div>
          {ticket.busNumber && (
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm text-gray-500">Bus Number</span>
              <span className="font-medium">{ticket.busNumber}</span>
            </div>
          )}
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">Passenger Type</span>
            <span className="font-medium">
              {ticket.passengerType.charAt(0).toUpperCase() +
                ticket.passengerType.slice(1)}
              {ticket.numberOfPassengers > 1 &&
                ` (${ticket.numberOfPassengers})`}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">Fare</span>
            <span className="font-medium">₹{ticket.fare.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-gray-500">Status</span>
            <span
              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                ticket.paymentStatus === "paid"
                  ? "bg-green-100 text-green-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {ticket.paymentStatus === "paid" ? "Paid" : "Pending Payment"}
            </span>
          </div>
        </div>

        <div className="flex space-x-3">
          <Button className="flex-1" onClick={downloadTicket}>
            <Download className="mr-2 h-4 w-4" /> Download
          </Button>
          <Button variant="outline" className="flex-1" onClick={printTicket}>
            <Printer className="mr-2 h-4 w-4" /> Print
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
