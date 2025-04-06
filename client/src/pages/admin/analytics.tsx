import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { StatCard } from "@/components/ui/dashboard/stat-card";
import { ArrowLeft, BarChart, LineChart, PieChart, TrendingUp, CircleDollarSign, Users, CreditCard, Ticket } from "lucide-react";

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

export default function AdminAnalytics() {
  const { user } = useAuth();
  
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
  
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Link href="/admin">
                  <Button variant="ghost" size="sm" className="gap-1">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                </Link>
                <h1 className="text-2xl font-heading font-bold text-gray-800">Analytics Dashboard</h1>
              </div>
              <p className="text-gray-600">Detailed system performance metrics and insights</p>
            </div>
          </div>
          
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {analytics && (
              <>
                <StatCard
                  title="Total Smart Passes"
                  value={analytics.totalPasses.toLocaleString()}
                  trend={8.2}
                  trendLabel="vs last month"
                  icon={<CreditCard />}
                  iconColor="text-blue-600"
                  iconBgColor="bg-blue-100"
                  description="Approved passes across all districts"
                />
                
                <StatCard
                  title="Total Revenue"
                  value={`₹${(analytics.ticketRevenue/100000).toFixed(1)}L`}
                  trend={12.5}
                  trendLabel="vs last quarter"
                  icon={<CircleDollarSign />}
                  iconColor="text-green-600"
                  iconBgColor="bg-green-100"
                  description="Cumulative ticket revenue"
                />
                
                <StatCard
                  title="Total Tickets"
                  value={analytics.totalTickets.toLocaleString()}
                  trend={5.3}
                  trendLabel="vs last month"
                  icon={<Ticket />}
                  iconColor="text-purple-600"
                  iconBgColor="bg-purple-100"
                  description="All ticket types combined"
                />
                
                <StatCard
                  title="Today's Activity"
                  value={analytics.todayTickets.toString()}
                  trend={18.7}
                  trendLabel="vs yesterday"
                  icon={<TrendingUp />}
                  iconColor="text-amber-600"
                  iconBgColor="bg-amber-100"
                  description="Tickets issued today"
                />
              </>
            )}
          </div>
          
          {/* Charts and Detailed Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart className="h-5 w-5 text-primary" />
                  Route Performance
                </CardTitle>
                <CardDescription>Top performing routes by ticket volume</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                {topRoutes && topRoutes.length > 0 ? (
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
                  <div className="flex items-center justify-center h-full">
                    <p className="text-gray-500">No route data available</p>
                  </div>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LineChart className="h-5 w-5 text-emerald-600" />
                  Revenue Trends
                </CardTitle>
                <CardDescription>Monthly revenue analysis</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">Detailed revenue charts will be integrated here</p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-blue-600" />
                  Pass Distribution
                </CardTitle>
                <CardDescription>Smart pass distribution by district</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">District-wise pass distribution charts will be integrated here</p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-violet-600" />
                  User Demographics
                </CardTitle>
                <CardDescription>User analysis by category and behavior</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">User demographic analytics will be integrated here</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      
      <Footer />
    </div>
  );
}