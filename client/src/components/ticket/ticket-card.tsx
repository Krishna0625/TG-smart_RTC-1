import { Ticket as TicketType } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QrCode, ArrowRight, Calendar, Clock, Route, Users } from "lucide-react";

interface TicketCardProps {
  ticket: TicketType;
  onClick?: () => void;
}

export function TicketCard({ ticket, onClick }: TicketCardProps) {
  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Format time from createdAt
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };
  
  // Get source and destination labels (capitalize first letter)
  const getLocationLabel = (location: string) => {
    return location.charAt(0).toUpperCase() + location.slice(1);
  };
  
  // Get passenger type label
  const getPassengerTypeLabel = (type: string) => {
    switch (type) {
      case "adult":
        return "Adult";
      case "child":
        return "Child";
      case "senior":
        return "Senior Citizen";
      default:
        return type;
    }
  };

  return (
    <div 
      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center mb-2">
            <span className="font-medium text-lg">{getLocationLabel(ticket.source)}</span>
            <ArrowRight className="text-gray-400 mx-3" />
            <span className="font-medium text-lg">{getLocationLabel(ticket.destination)}</span>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            {ticket.busNumber && (
              <div className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 mr-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m-8 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
                <span>Bus #{ticket.busNumber}</span>
              </div>
            )}
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              <span>{formatDate(ticket.journeyDate)}</span>
            </div>
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-1" />
              <span>{formatTime(ticket.createdAt.toString())}</span>
            </div>
            <div className="flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z"
                />
              </svg>
              <span>Ticket #{ticket.ticketNumber}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 md:mt-0 flex items-center">
          <Badge 
            className={
              ticket.paymentStatus === "paid" 
                ? "bg-green-100 text-green-800 mr-3 font-medium" 
                : "bg-amber-100 text-amber-800 mr-3 font-medium"
            }
          >
            {ticket.paymentStatus === "paid" ? "Paid" : "Pending Payment"}
          </Badge>
          <Button 
            variant="ghost" 
            size="sm" 
            className="p-1 text-primary"
            onClick={(e) => {
              e.stopPropagation();
              onClick && onClick();
            }}
          >
            <QrCode className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
