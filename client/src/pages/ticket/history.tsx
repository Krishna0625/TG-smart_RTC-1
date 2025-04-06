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
import { Loader2, History, Ticket as TicketIcon, FilterIcon, SearchIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

import type { Ticket as TicketType } from "@shared/schema";

export default function TicketHistory() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [timeFilter, setTimeFilter] = useState("all");
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null);
  
  const { 
    data: tickets, 
    isLoading,
    error
  } = useQuery<TicketType[]>({
    queryKey: ["/api/tickets"],
    enabled: !!user,
  });
  
  // Apply time filter
  const filterTickets = (tickets: TicketType[] | undefined) => {
    if (!tickets) return [];
    
    const now = new Date();
    
    return tickets.filter(ticket => {
      const ticketDate = new Date(ticket.createdAt);
      const daysDiff = Math.floor((now.getTime() - ticketDate.getTime()) / (1000 * 60 * 60 * 24));
      
      switch (timeFilter) {
        case "today":
          return daysDiff === 0;
        case "week":
          return daysDiff < 7;
        case "month":
          return daysDiff < 30;
        default:
          return true;
      }
    });
  };
  
  // Apply search filter
  const searchTickets = (tickets: TicketType[]) => {
    if (!searchTerm) return tickets;
    
    const search = searchTerm.toLowerCase();
    return tickets.filter(ticket => (
      ticket.ticketNumber.toLowerCase().includes(search) ||
      ticket.source.toLowerCase().includes(search) ||
      ticket.destination.toLowerCase().includes(search) ||
      ticket.journeyDate.toLowerCase().includes(search)
    ));
  };
  
  const filteredTickets = searchTickets(filterTickets(tickets));
  
  // Group tickets by month for a more organized view
  const groupTicketsByMonth = (tickets: TicketType[]) => {
    const groups: Record<string, TicketType[]> = {};
    
    tickets.forEach(ticket => {
      const date = new Date(ticket.createdAt);
      const monthYear = `${date.toLocaleString('default', { month: 'long' })} ${date.getFullYear()}`;
      
      if (!groups[monthYear]) {
        groups[monthYear] = [];
      }
      
      groups[monthYear].push(ticket);
    });
    
    return groups;
  };
  
  const groupedTickets = groupTicketsByMonth(filteredTickets);
  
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
            <h1 className="text-2xl font-heading font-bold text-gray-800">Travel History</h1>
            <p className="text-gray-600">View your past journeys and ticket details</p>
          </div>
          
          <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search journeys..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <FilterIcon className="h-4 w-4 text-gray-500" />
              <Select 
                defaultValue="all" 
                onValueChange={setTimeFilter}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Filter by time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Card>
            <CardHeader className="border-b border-gray-200">
              <CardTitle className="flex items-center">
                <History className="mr-2 h-5 w-5" />
                Travel History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <p className="text-red-500">Failed to load ticket history</p>
                </div>
              ) : filteredTickets.length > 0 ? (
                <div className="space-y-8">
                  {Object.entries(groupedTickets).map(([monthYear, tickets]) => (
                    <div key={monthYear}>
                      <h3 className="text-md font-medium text-gray-700 mb-4">{monthYear}</h3>
                      <div className="space-y-4">
                        {tickets.map(ticket => (
                          <TicketCard 
                            key={ticket.id} 
                            ticket={ticket} 
                            onClick={() => handleOpenTicket(ticket)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <div className="mx-auto h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                    <History className="h-8 w-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 mb-2">
                    {searchTerm ? "No tickets matching your search" : "No travel history found"}
                  </p>
                  <p className="text-gray-400 text-sm mb-6">
                    {searchTerm ? "Try a different search term" : "Your travel history will appear here once you've taken a journey"}
                  </p>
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
