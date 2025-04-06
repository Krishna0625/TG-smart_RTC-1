import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { PassCard } from "@/components/smart-pass/pass-card";
import { TicketCard } from "@/components/ticket/ticket-card";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard, Ticket as TicketIcon, History, ArrowRight, Route as RouteIcon } from "lucide-react";

import type { SmartPass, Ticket as TicketType } from "@shared/schema";

export default function WomenDashboard() {
  const { user } = useAuth();
  
  const { 
    data: smartPasses, 
    isLoading: isLoadingPasses,
    error: passesError
  } = useQuery<SmartPass[]>({
    queryKey: ["/api/smart-pass"],
    enabled: !!user,
  });
  
  const { 
    data: tickets, 
    isLoading: isLoadingTickets,
    error: ticketsError
  } = useQuery<TicketType[]>({
    queryKey: ["/api/tickets"],
    enabled: !!user,
  });
  
  const latestPass = smartPasses?.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )[0];
  
  const recentTickets = tickets?.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 3);

  const hasApprovedPass = smartPasses?.some(pass => pass.status === "approved");
  const hasPendingPass = smartPasses?.some(pass => pass.status === "pending");

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-heading font-bold text-gray-800">Women's Dashboard</h1>
            <p className="text-gray-600">Manage your smart pass and travel with ease</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {/* Smart Pass Status */}
              <Card className="mb-6">
                <CardHeader className="pb-4 border-b">
                  <div className="flex items-center justify-between">
                    <CardTitle>Smart Pass Status</CardTitle>
                    {!isLoadingPasses && !hasApprovedPass && !hasPendingPass && (
                      <Link href="/smart-pass/apply">
                        <Button size="sm">
                          Apply Now
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  {isLoadingPasses ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : passesError ? (
                    <div className="text-center py-8">
                      <p className="text-red-500">Failed to load smart pass</p>
                    </div>
                  ) : smartPasses && smartPasses.length > 0 && latestPass ? (
                    <PassCard pass={latestPass} />
                  ) : (
                    <div className="text-center py-6">
                      <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                        <CreditCard className="h-8 w-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium mb-2">No Smart Pass Found</h3>
                      <p className="text-gray-500 mb-4">
                        Apply for a smart pass to enjoy hassle-free travel across Telangana
                      </p>
                      <Link href="/smart-pass/apply">
                        <Button>
                          Apply for Smart Pass
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Recent Tickets */}
              <Card>
                <CardHeader className="pb-4 border-b">
                  <div className="flex items-center justify-between">
                    <CardTitle>Recent Travel</CardTitle>
                    <Link href="/tickets/history">
                      <Button variant="ghost" size="sm" className="text-primary">
                        View All <ArrowRight className="ml-1 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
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
                  ) : recentTickets && recentTickets.length > 0 ? (
                    <div className="space-y-4">
                      {recentTickets.map(ticket => (
                        <TicketCard key={ticket.id} ticket={ticket} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <History className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                      <p className="text-gray-500">No travel history found</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Link href="/tickets/book">
                    <Button className="w-full flex items-center justify-between bg-secondary hover:bg-secondary/90">
                      <span>Book Ticket</span>
                      <TicketIcon className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                  
                  <Link href="/smart-pass/status">
                    <Button className="w-full flex items-center justify-between">
                      <span>Smart Pass Details</span>
                      <CreditCard className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                  
                  <Link href="/dashboard/travel-history">
                    <Button className="w-full flex items-center justify-between" variant="outline">
                      <span>Travel History</span>
                      <RouteIcon className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
              
              {/* Help Card */}
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Need Help?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600">
                    If you're having trouble with your smart pass or need assistance with booking tickets, our support team is here to help.
                  </p>
                  <div className="flex justify-between">
                    <Button variant="outline" size="sm">
                      FAQs
                    </Button>
                    <Button variant="outline" size="sm">
                      Contact Support
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              {/* Travel Tips */}
              <Card>
                <CardHeader className="pb-4 bg-primary/5">
                  <CardTitle className="text-lg">Travel Tips</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3 text-sm">
                    <li className="flex items-start">
                      <div className="bg-primary/10 rounded-full p-1 mr-2 mt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3 text-primary">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      </div>
                      <span>Keep your smart pass QR code ready before boarding</span>
                    </li>
                    <li className="flex items-start">
                      <div className="bg-primary/10 rounded-full p-1 mr-2 mt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3 text-primary">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      </div>
                      <span>Book tickets in advance during peak hours</span>
                    </li>
                    <li className="flex items-start">
                      <div className="bg-primary/10 rounded-full p-1 mr-2 mt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3 text-primary">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      </div>
                      <span>Report any issues with your smart pass immediately</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
      
      <Footer />
    </div>
  );
}
