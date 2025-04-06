import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { TicketCard as TicketComponent } from "@/components/ticket/ticket-card";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Ticket as TicketIcon, ClipboardList, History, Route as RouteIcon } from "lucide-react";

import type { Ticket as TicketType } from "@shared/schema";

export default function PassengerDashboard() {
  const { user } = useAuth();
  
  const { 
    data: tickets, 
    isLoading: isLoadingTickets,
    error: ticketsError
  } = useQuery<TicketType[]>({
    queryKey: ["/api/tickets"],
    enabled: !!user,
  });
  
  // Filter active tickets (recent, not yet used)
  const activeTickets = tickets?.filter(ticket => {
    // Consider tickets from the past 24 hours as active
    const ticketDate = new Date(ticket.createdAt);
    const now = new Date();
    const hoursDiff = (now.getTime() - ticketDate.getTime()) / (1000 * 60 * 60);
    return hoursDiff < 24;
  });

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-heading font-bold text-gray-800">Passenger Dashboard</h1>
            <p className="text-gray-600">Book tickets and manage your journeys</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium">Quick Book</CardTitle>
                  <TicketIcon className="h-5 w-5 text-secondary" />
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm text-gray-600 mb-4">
                  Book a new digital ticket for your journey
                </CardDescription>
                <Link href="/tickets/book">
                  <Button className="w-full bg-secondary hover:bg-secondary/90">
                    Book Now
                  </Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium">My Tickets</CardTitle>
                  <ClipboardList className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm text-gray-600 mb-4">
                  View and manage your active tickets
                </CardDescription>
                <Link href="/tickets/view">
                  <Button className="w-full">
                    View Tickets
                  </Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium">Ticket History</CardTitle>
                  <History className="h-5 w-5 text-gray-500" />
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm text-gray-600 mb-4">
                  Review your past ticket purchases
                </CardDescription>
                <Link href="/tickets/history">
                  <Button className="w-full bg-gray-600 hover:bg-gray-700">
                    View Tickets
                  </Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium">Travel History</CardTitle>
                  <RouteIcon className="h-5 w-5 text-amber-600" />
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm text-gray-600 mb-4">
                  View all your past journeys and travels
                </CardDescription>
                <Link href="/dashboard/travel-history">
                  <Button className="w-full bg-amber-600 hover:bg-amber-700">
                    View Travels
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
          
          <Card className="mb-6">
            <CardHeader className="pb-4 border-b">
              <CardTitle>Active Tickets</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {isLoadingTickets ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : ticketsError ? (
                <div className="text-center py-8">
                  <p className="text-red-500">Failed to load tickets</p>
                </div>
              ) : activeTickets && activeTickets.length > 0 ? (
                <div className="space-y-4">
                  {activeTickets.map((ticket) => (
                    <TicketComponent key={ticket.id} ticket={ticket} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="mx-auto h-12 w-12 text-gray-300 mb-3"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
                  </svg>
                  <p className="text-gray-500">You don't have any active tickets</p>
                  <Link href="/tickets/book">
                    <Button className="mt-3">
                      Book a Ticket
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
      
      <Footer />
    </div>
  );
}
