import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { TicketCard } from "@/components/ticket/ticket-card";
import { QRModal } from "@/components/ticket/qr-modal";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Ticket as TicketIcon, SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";

import type { Ticket as TicketType } from "@shared/schema";

export default function ViewTickets() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null);
  
  const { 
    data: tickets, 
    isLoading,
    error
  } = useQuery<TicketType[]>({
    queryKey: ["/api/tickets"],
    enabled: !!user,
  });
  
  // Filter active tickets (not older than 7 days)
  const activeTickets = tickets?.filter(ticket => {
    const ticketDate = new Date(ticket.createdAt);
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - ticketDate.getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff < 7;
  });
  
  // Filter tickets based on search term
  const filteredTickets = activeTickets?.filter(ticket => {
    if (!searchTerm) return true;
    
    const search = searchTerm.toLowerCase();
    return (
      ticket.ticketNumber.toLowerCase().includes(search) ||
      ticket.source.toLowerCase().includes(search) ||
      ticket.destination.toLowerCase().includes(search) ||
      ticket.journeyDate.toLowerCase().includes(search)
    );
  });
  
  const handleOpenTicket = (ticket: TicketType) => {
    setSelectedTicket(ticket);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-heading font-bold text-gray-800">My Tickets</h1>
            <p className="text-gray-600">View and manage your active digital tickets</p>
          </div>
          
          <div className="mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-64">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search tickets..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Link href="/tickets/book">
              <Button className="w-full md:w-auto bg-secondary hover:bg-secondary/90">
                <TicketIcon className="mr-2 h-4 w-4" />
                Book New Ticket
              </Button>
            </Link>
          </div>
          
          <Card>
            <CardHeader className="border-b border-gray-200">
              <CardTitle>Active Tickets</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <p className="text-red-500">Failed to load tickets</p>
                </div>
              ) : filteredTickets && filteredTickets.length > 0 ? (
                <div className="space-y-4">
                  {filteredTickets.map(ticket => (
                    <TicketCard 
                      key={ticket.id} 
                      ticket={ticket} 
                      onClick={() => handleOpenTicket(ticket)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <TicketIcon className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                  <p className="text-gray-500 mb-2">
                    {searchTerm ? "No tickets matching your search" : "You don't have any active tickets"}
                  </p>
                  <p className="text-gray-400 text-sm mb-6">
                    {searchTerm ? "Try a different search term" : "Book a ticket to start your journey"}
                  </p>
                  <Link href="/tickets/book">
                    <Button>
                      Book a Ticket
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
          
          {selectedTicket && (
            <QRModal 
              ticket={selectedTicket} 
              onClose={() => setSelectedTicket(null)} 
            />
          )}
        </main>
      </div>
      
      <Footer />
    </div>
  );
}
