import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { Scanner } from "@/components/conductor/scanner";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  QrCode, 
  Ticket, 
  CreditCard,
  Bus,
  Clock,
  Calendar,
  RefreshCw
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function ConductorDashboard() {
  const { user } = useAuth();
  const [isScannerOpen, setScannerOpen] = useState(false);
  const [scanType, setScanType] = useState<"ticket" | "pass">("ticket");
  
  // For simplicity, we'll use mock data for the journey summary
  // This would typically come from an API call in a real application
  const journeySummary = {
    busNumber: "329A",
    route: "Hyderabad - Warangal",
    departure: "12:30 PM",
    expectedArrival: "3:30 PM",
    totalTickets: 42,
    totalCollection: 1560,
    smartPasses: 12,
    onlineTickets: 8
  };
  
  // This would also come from an API call in a real application
  const recentTickets = [
    {
      id: 1,
      ticketNumber: "TRN923847",
      passenger: "Ramesh Kumar",
      journey: "Hyderabad → Warangal",
      amount: 120,
      time: "13:45",
      status: "paid"
    },
    {
      id: 2,
      ticketNumber: "TRN923846",
      passenger: "Priya Sharma",
      journey: "Hyderabad → Nizamabad",
      amount: 150,
      time: "13:42",
      status: "paid"
    },
    {
      id: 3,
      ticketNumber: "TRN923845",
      passenger: "Suresh Reddy",
      journey: "Hyderabad → Karimnagar",
      amount: 180,
      time: "13:30",
      status: "pending"
    }
  ];

  const openScanner = (type: "ticket" | "pass") => {
    setScanType(type);
    setScannerOpen(true);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-heading font-bold text-gray-800">Conductor Dashboard</h1>
            <p className="text-gray-600">Verify tickets and manage passenger journeys</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium">Scan Ticket</CardTitle>
                  <QrCode className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm text-gray-600 mb-4">
                  Verify passenger tickets via QR code
                </CardDescription>
                <Button 
                  className="w-full" 
                  onClick={() => openScanner("ticket")}
                >
                  Open Scanner
                </Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium">Issue Ticket</CardTitle>
                  <Ticket className="h-5 w-5 text-secondary" />
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm text-gray-600 mb-4">
                  Issue new tickets to onboard passengers
                </CardDescription>
                <Link href="/conductor/issue-ticket">
                  <Button className="w-full bg-secondary hover:bg-secondary/90">
                    Issue New Ticket
                  </Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium">Verify Smart Pass</CardTitle>
                  <CreditCard className="h-5 w-5 text-gray-500" />
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm text-gray-600 mb-4">
                  Check validity of women's smart passes
                </CardDescription>
                <Button 
                  className="w-full bg-gray-600 hover:bg-gray-700"
                  onClick={() => openScanner("pass")}
                >
                  Scan Smart Pass
                </Button>
              </CardContent>
            </Card>
          </div>
          
          <Card className="mb-6">
            <CardHeader className="px-5 py-4 border-b border-gray-200 flex justify-between items-center">
              <CardTitle>Today's Journey</CardTitle>
              <div>
                <span className="text-sm text-gray-600">Bus #:</span>
                <span className="font-medium ml-1">{journeySummary.busNumber}</span>
              </div>
            </CardHeader>
            <CardContent className="p-5">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-4">
                <div>
                  <div className="flex items-center">
                    <span className="font-medium">Route:</span>
                    <span className="ml-2">{journeySummary.route}</span>
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    <span>Departure: {journeySummary.departure}</span>
                    <span className="mx-2">|</span>
                    <span>Expected Arrival: {journeySummary.expectedArrival}</span>
                  </div>
                </div>
                <div>
                  <Button className="bg-primary text-white px-3 py-1 rounded text-sm">
                    View Route
                  </Button>
                </div>
              </div>
              
              <div className="mb-4">
                <h3 className="font-medium text-gray-800 mb-3">Journey Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-primary">{journeySummary.totalTickets}</div>
                    <div className="text-xs text-gray-600">Total Tickets</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-secondary">₹{journeySummary.totalCollection}</div>
                    <div className="text-xs text-gray-600">Total Collection</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-600">{journeySummary.smartPasses}</div>
                    <div className="text-xs text-gray-600">Smart Passes</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-600">{journeySummary.onlineTickets}</div>
                    <div className="text-xs text-gray-600">Online Tickets</div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-800 mb-3">Recent Tickets</h3>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ticket #</TableHead>
                        <TableHead>Passenger</TableHead>
                        <TableHead>Journey</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentTickets.map((ticket) => (
                        <TableRow key={ticket.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium">{ticket.ticketNumber}</TableCell>
                          <TableCell>{ticket.passenger}</TableCell>
                          <TableCell>{ticket.journey}</TableCell>
                          <TableCell>₹{ticket.amount}</TableCell>
                          <TableCell>{ticket.time}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={ticket.status === "paid" ? "success" : "warning"}
                              className={ticket.status === "paid" 
                                ? "bg-green-100 text-green-800" 
                                : "bg-yellow-100 text-yellow-800"
                              }
                            >
                              {ticket.status === "paid" ? "Paid" : "Pending"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Scanner Modal */}
          {isScannerOpen && (
            <Scanner 
              type={scanType} 
              onClose={() => setScannerOpen(false)} 
            />
          )}
        </main>
      </div>
      
      <Footer />
    </div>
  );
}
