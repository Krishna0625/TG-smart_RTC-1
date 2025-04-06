import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { PassCard } from "@/components/smart-pass/pass-card";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, AlertCircle, CheckCircle, XCircle, Clock } from "lucide-react";

import type { SmartPass } from "@shared/schema";

export default function SmartPassStatus() {
  const { user } = useAuth();
  
  const { 
    data: smartPasses, 
    isLoading,
    error
  } = useQuery<SmartPass[]>({
    queryKey: ["/api/smart-pass"],
    enabled: !!user,
  });
  
  const hasApprovedPass = smartPasses?.some(pass => pass.status === "approved");
  const latestPass = smartPasses?.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )[0];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case "rejected":
        return <XCircle className="h-6 w-6 text-red-500" />;
      default:
        return <Clock className="h-6 w-6 text-yellow-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "approved":
        return "Approved";
      case "rejected":
        return "Rejected";
      default:
        return "Pending";
    }
  };

  const getStatusDescription = (status: string, rejectReason?: string | null) => {
    switch (status) {
      case "approved":
        return "Your smart pass has been approved. You can now download your digital pass or request a physical card.";
      case "rejected":
        return `Your application has been rejected. Reason: ${rejectReason || "Not specified"}. Please apply again with the correct information.`;
      default:
        return "Your application is currently under review. This typically takes 2-3 business days.";
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-heading font-bold text-gray-800">Smart Pass Status</h1>
            <p className="text-gray-600">View and manage your smart pass application</p>
          </div>
          
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                Failed to load smart pass information. Please try again later.
              </AlertDescription>
            </Alert>
          ) : smartPasses && smartPasses.length > 0 ? (
            <>
              <Alert 
                variant={
                  latestPass?.status === "approved" 
                    ? "default" 
                    : latestPass?.status === "rejected" 
                    ? "destructive" 
                    : "warning"
                }
                className={
                  latestPass?.status === "approved" 
                    ? "bg-green-50 border-green-200 text-green-800" 
                    : latestPass?.status === "rejected" 
                    ? "bg-red-50 border-red-200" 
                    : "bg-yellow-50 border-yellow-200 text-yellow-800"
                }
              >
                {getStatusIcon(latestPass?.status || "pending")}
                <AlertTitle className="ml-2">
                  Application Status: {getStatusText(latestPass?.status || "pending")}
                </AlertTitle>
                <AlertDescription className="ml-2">
                  {getStatusDescription(latestPass?.status || "pending", latestPass?.rejectReason)}
                </AlertDescription>
              </Alert>
              
              <div className="mt-6">
                <Card>
                  <CardHeader className="border-b border-gray-200">
                    <CardTitle>Smart Pass Details</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <PassCard pass={latestPass} detailed />
                    
                    {latestPass?.status === "approved" && (
                      <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
                        <Button className="flex-1 flex items-center justify-center">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-2"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                            />
                          </svg>
                          Download Digital Pass
                        </Button>
                        <Button variant="outline" className="flex-1 flex items-center justify-center">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-2"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                            />
                          </svg>
                          Request Physical Card
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              {latestPass?.status === "rejected" && (
                <div className="mt-6 flex justify-center">
                  <Link href="/smart-pass/apply">
                    <Button>Apply Again</Button>
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium mb-2">No Smart Pass Found</h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                You haven't applied for a smart pass yet. Apply now to enjoy hassle-free travel
                across Telangana with special benefits for women passengers.
              </p>
              <Link href="/smart-pass/apply">
                <Button>Apply for Smart Pass</Button>
              </Link>
            </div>
          )}
        </main>
      </div>
      
      <Footer />
    </div>
  );
}
