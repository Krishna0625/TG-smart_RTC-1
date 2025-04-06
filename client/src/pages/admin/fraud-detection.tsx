import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { FraudAlerts } from "@/components/admin/fraud-alerts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, AlertTriangle, RefreshCcw, Shield } from "lucide-react";
import { FraudAlert } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function AdminFraudDetection() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const { 
    data: fraudAlerts, 
    isLoading: isLoadingAlerts,
    refetch: refetchAlerts
  } = useQuery<FraudAlert[]>({
    queryKey: ["/api/admin/fraud-alerts"],
    enabled: !!user && user.role === "admin",
  });
  
  const runFraudDetectionMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/run-fraud-detection");
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Fraud detection complete",
        description: "System has completed scanning for potential fraudulent activities",
        variant: "default",
      });
      refetchAlerts();
    },
    onError: (error: Error) => {
      toast({
        title: "Error running fraud detection",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const handleRunFraudDetection = () => {
    runFraudDetectionMutation.mutate();
  };
  
  const getAlertStatusCount = (status: "new" | "investigating" | "resolved") => {
    if (!fraudAlerts) return 0;
    return fraudAlerts.filter(alert => alert.status === status).length;
  };
  
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Link href="/dashboard/admin">
                  <Button variant="ghost" size="sm" className="gap-1">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                </Link>
                <h1 className="text-2xl font-heading font-bold text-gray-800">Fraud Detection</h1>
              </div>
              <p className="text-gray-600">Monitor and investigate potential fraudulent activities</p>
            </div>
            
            <Button 
              onClick={handleRunFraudDetection} 
              className="gap-2"
              disabled={runFraudDetectionMutation.isPending}
            >
              {runFraudDetectionMutation.isPending ? (
                <RefreshCcw className="h-4 w-4 animate-spin" />
              ) : (
                <Shield className="h-4 w-4" />
              )}
              Run Fraud Detection
            </Button>
          </div>
          
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Badge className="bg-red-100 text-red-800 hover:bg-red-200">
                    New
                  </Badge>
                  <span>New Alerts</span>
                </CardTitle>
                <CardDescription>Alerts requiring attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {getAlertStatusCount("new")}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-200">
                    In Progress
                  </Badge>
                  <span>Under Investigation</span>
                </CardTitle>
                <CardDescription>Alerts being investigated</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {getAlertStatusCount("investigating")}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                    Resolved
                  </Badge>
                  <span>Resolved Cases</span>
                </CardTitle>
                <CardDescription>Completed investigations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {getAlertStatusCount("resolved")}
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Fraud Alerts */}
          <Card>
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                Fraud Alerts
              </CardTitle>
              <CardDescription>
                Review and manage potential fraudulent activities detected in the system
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <FraudAlerts 
                alerts={fraudAlerts || []} 
                isLoading={isLoadingAlerts} 
                onAlertUpdated={refetchAlerts}
              />
            </CardContent>
          </Card>
        </main>
      </div>
      
      <Footer />
    </div>
  );
}