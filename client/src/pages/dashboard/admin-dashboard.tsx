import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { PassApproval } from "@/components/admin/pass-approval";
import { AdminScanner } from "@/components/admin/scanner";
import { FraudAlerts } from "@/components/admin/fraud-alerts";
import { StatCard } from "@/components/ui/dashboard/stat-card";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  CreditCard, 
  Ticket, 
  RefreshCw, 
  Users, 
  ChevronsUpDown, 
  AlertCircle, 
  ArrowRight, 
  Clock,
  ScanLine,
  Shield,
  QrCode,
  UserCog,
  ShieldAlert
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface AnalyticsData {
  totalPasses: number;
  totalTickets: number;
  pendingPasses: number;
  todayTickets: number;
  ticketRevenue: number;
}

interface TopRouteData {
  route: string;
  count: number;
}

interface FraudAlert {
  id: number;
  alertNumber: string;
  type: string;
  userId: number;
  details: string;
  status: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [showTicketScanner, setShowTicketScanner] = useState(false);
  const [showPassScanner, setShowPassScanner] = useState(false);
  
  const { 
    data: analytics, 
    isLoading: isLoadingAnalytics 
  } = useQuery<AnalyticsData>({
    queryKey: ["/api/admin/analytics"],
    enabled: !!user && user.role === "admin",
  });
  
  const { 
    data: topRoutes, 
    isLoading: isLoadingTopRoutes 
  } = useQuery<TopRouteData[]>({
    queryKey: ["/api/admin/top-routes"],
    enabled: !!user && user.role === "admin",
  });
  
  const { 
    data: fraudAlerts, 
    isLoading: isLoadingFraudAlerts 
  } = useQuery<FraudAlert[]>({
    queryKey: ["/api/admin/fraud-alerts"],
    enabled: !!user && user.role === "admin",
  });

  // Get the count of new alerts
  const newAlertsCount = fraudAlerts?.filter(alert => alert.status === "new").length || 0;

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-heading font-bold text-gray-800">Administrator Dashboard</h1>
            <p className="text-gray-600">Monitor system performance and manage approvals</p>
          </div>
          
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {isLoadingAnalytics ? (
              Array(4).fill(0).map((_, i) => (
                <Card key={i} className="p-5">
                  <div className="flex items-center justify-center h-24">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                </Card>
              ))
            ) : analytics ? (
              <>
                <StatCard
                  title="Total Smart Passes"
                  value={analytics.totalPasses.toLocaleString()}
                  trend={8.2}
                  trendLabel="vs last month"
                  icon={<CreditCard />}
                  iconColor="text-blue-600"
                  iconBgColor="bg-blue-100"
                />
                
                <StatCard
                  title="Digital Tickets Today"
                  value={analytics.todayTickets.toLocaleString()}
                  trend={12.5}
                  trendLabel="vs yesterday"
                  icon={<Ticket />}
                  iconColor="text-green-600"
                  iconBgColor="bg-green-100"
                />
                
                <StatCard
                  title="Online Revenue"
                  value={`₹${(analytics.ticketRevenue/100000).toFixed(1)}L`}
                  trend={5.3}
                  trendLabel="vs last week"
                  icon={<RefreshCw />}
                  iconColor="text-purple-600"
                  iconBgColor="bg-purple-100"
                />
                
                <StatCard
                  title="Pending Approvals"
                  value={analytics.pendingPasses.toString()}
                  link="/admin/smart-passes"
                  linkText="Review applications"
                  icon={<Clock />}
                  iconColor="text-yellow-600"
                  iconBgColor="bg-yellow-100"
                />
              </>
            ) : (
              <div className="col-span-4 text-center py-8">
                <p className="text-red-500">Failed to load analytics data</p>
              </div>
            )}
          </div>
          
          {/* Verification Tools */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Ticket Verification */}
            <Card className="relative overflow-hidden border-none shadow-lg">
              <div className="absolute top-0 right-0 bottom-0 w-1/3 bg-green-50"></div>
              <CardHeader className="relative">
                <div className="absolute top-4 right-4 bg-green-100 p-3 rounded-full">
                  <Ticket className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="font-heading font-semibold text-gray-800 text-xl">Ticket Verification</CardTitle>
                <CardDescription>Verify digital tickets using QR code or ticket number</CardDescription>
              </CardHeader>
              <CardContent className="relative">
                <p className="text-sm text-gray-500 mb-4">
                  Quickly check ticket authenticity and details for any passenger
                </p>
                <Button onClick={() => setShowTicketScanner(true)} className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600">
                  <ScanLine className="h-4 w-4 mr-2" />
                  Scan/Verify Ticket
                </Button>
              </CardContent>
            </Card>
            
            {/* Pass Verification */}
            <Card className="relative overflow-hidden border-none shadow-lg">
              <div className="absolute top-0 right-0 bottom-0 w-1/3 bg-blue-50"></div>
              <CardHeader className="relative">
                <div className="absolute top-4 right-4 bg-blue-100 p-3 rounded-full">
                  <CreditCard className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="font-heading font-semibold text-gray-800 text-xl">Pass Verification</CardTitle>
                <CardDescription>Verify smart passes for women &amp; eligible passengers</CardDescription>
              </CardHeader>
              <CardContent className="relative">
                <p className="text-sm text-gray-500 mb-4">
                  Quickly verify pass validity and details using QR code or pass number
                </p>
                <Button onClick={() => setShowPassScanner(true)} className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600">
                  <QrCode className="h-4 w-4 mr-2" />
                  Scan/Verify Pass
                </Button>
              </CardContent>
            </Card>
            
            {/* User Management */}
            <Card className="relative overflow-hidden border-none shadow-lg">
              <div className="absolute top-0 right-0 bottom-0 w-1/3 bg-purple-50"></div>
              <CardHeader className="relative">
                <div className="absolute top-4 right-4 bg-purple-100 p-3 rounded-full">
                  <UserCog className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="font-heading font-semibold text-gray-800 text-xl">User Management</CardTitle>
                <CardDescription>Manage passenger and conductor accounts</CardDescription>
              </CardHeader>
              <CardContent className="relative">
                <p className="text-sm text-gray-500 mb-4">
                  View and manage system users, update privileges and status
                </p>
                <Link href="/admin/users">
                  <Button className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600">
                    <Users className="h-4 w-4 mr-2" />
                    Manage Users
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Pending Smart Pass Applications */}
            <Card>
              <CardHeader className="px-5 py-4 border-b border-gray-200 flex justify-between items-center">
                <CardTitle className="font-heading font-semibold text-gray-800">Pending Smart Pass Applications</CardTitle>
                <Select defaultValue="all">
                  <SelectTrigger className="w-[150px] text-sm h-8 border border-gray-300 rounded px-2 py-1">
                    <SelectValue placeholder="All Districts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Districts</SelectItem>
                    <SelectItem value="hyderabad">Hyderabad</SelectItem>
                    <SelectItem value="warangal">Warangal</SelectItem>
                    <SelectItem value="karimnagar">Karimnagar</SelectItem>
                  </SelectContent>
                </Select>
              </CardHeader>
              <CardContent className="p-5">
                <PassApproval />
              </CardContent>
            </Card>
            
            {/* Top Routes by Ticket Sales */}
            <Card>
              <CardHeader className="px-5 py-4 border-b border-gray-200">
                <CardTitle className="font-heading font-semibold text-gray-800">Top Routes by Ticket Sales</CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                {isLoadingTopRoutes ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : topRoutes && topRoutes.length > 0 ? (
                  <div className="space-y-4">
                    {topRoutes.map((route, index) => (
                      <div key={index} className="flex items-center">
                        <div className="w-full">
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700">{route.route}</span>
                            <span className="text-sm font-medium text-gray-700">{route.count} tickets</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div 
                              className="bg-primary h-2.5 rounded-full" 
                              style={{ 
                                width: `${Math.min(100, (route.count / (topRoutes[0]?.count || 1)) * 100)}%` 
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-gray-500">No route data available</p>
                  </div>
                )}
                <div className="mt-4 text-center">
                  <Link href="/admin/analytics">
                    <Button variant="link" className="text-primary hover:text-primary/90 text-sm">
                      View Detailed Analytics
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Fraud Detection Alerts */}
          <Card className="mb-6">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle>Fraud Detection System</CardTitle>
                <CardDescription>Monitor and manage suspicious activities</CardDescription>
              </div>
              <ShieldAlert className="h-6 w-6 text-amber-500" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500 mb-4">
                Our intelligent fraud detection system helps identify suspicious patterns and protect your transportation network
              </p>
              <Link href="/admin/fraud-detection">
                <Button className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600">
                  <ShieldAlert className="h-4 w-4 mr-2" />
                  View Fraud Detection Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>
          
          <FraudAlerts />
          
          {/* Development Tools Card (only visible in development) */}
          <Card className="mb-6">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle>Development Tools</CardTitle>
                <CardDescription>Tools for testing and development</CardDescription>
              </div>
              <div className="p-2 rounded-full bg-gray-100">
                <RefreshCw className="h-5 w-5 text-gray-600" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500 mb-4">
                These tools are for development and testing purposes only.
                They allow you to quickly seed test data to populate the application.
              </p>
              <Link href="/admin/seed-data">
                <Button variant="outline" className="w-full border-gray-300 hover:bg-gray-50">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Seed Test Data
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
      
      <Footer />
      
      {/* Ticket Scanner */}
      {showTicketScanner && (
        <AdminScanner 
          type="ticket" 
          onClose={() => setShowTicketScanner(false)} 
        />
      )}
      
      {/* Pass Scanner */}
      {showPassScanner && (
        <AdminScanner 
          type="pass" 
          onClose={() => setShowPassScanner(false)} 
        />
      )}
    </div>
  );
}
