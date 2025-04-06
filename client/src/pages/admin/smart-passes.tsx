import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";
import { format } from "date-fns";
import { PassApproval } from "@/components/admin/pass-approval";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TabsContent, Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search, Filter, X, CreditCard } from "lucide-react";
import { SmartPass } from "@shared/schema";

export default function AdminSmartPasses() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [currentTab, setCurrentTab] = useState<"all" | "pending">("all");
  
  const { 
    data: allPasses, 
    isLoading: isLoadingAll,
    refetch: refetchAll
  } = useQuery<SmartPass[]>({
    queryKey: ["/api/smart-pass"],
    enabled: !!user && user.role === "admin" && currentTab === "all",
  });
  
  const { 
    data: pendingPasses, 
    isLoading: isLoadingPending,
    refetch: refetchPending
  } = useQuery<SmartPass[]>({
    queryKey: ["/api/smart-pass/pending"],
    enabled: !!user && user.role === "admin" && currentTab === "pending",
  });
  
  const currentPasses = currentTab === "all" ? allPasses : pendingPasses;
  const isLoading = currentTab === "all" ? isLoadingAll : isLoadingPending;
  
  const handleRefetch = () => {
    refetchAll();
    refetchPending();
  };
  
  const filteredPasses = currentPasses?.filter(pass => {
    // Apply search filter
    const searchMatch = 
      pass.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pass.passNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pass.phoneNumber.toLowerCase().includes(searchTerm);
    
    // Apply status filter
    const statusMatch = filterStatus === "all" || pass.status === filterStatus;
    
    return searchMatch && statusMatch;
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
                <Link href="/dashboard/admin">
                  <Button variant="ghost" size="sm" className="gap-1">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                </Link>
                <h1 className="text-2xl font-heading font-bold text-gray-800">Smart Pass Management</h1>
              </div>
              <p className="text-gray-600">Review, approve, or reject smart pass applications</p>
            </div>
          </div>
          
          <Tabs 
            defaultValue="all" 
            className="w-full"
            onValueChange={(value) => setCurrentTab(value as "all" | "pending")}
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <TabsList className="grid w-full sm:w-auto grid-cols-2">
                <TabsTrigger value="all">All Passes</TabsTrigger>
                <TabsTrigger value="pending">Pending Approval</TabsTrigger>
              </TabsList>
              
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search by name, number..."
                    className="pl-8 bg-gray-50"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button 
                      className="absolute right-2 top-2.5"
                      onClick={() => setSearchTerm("")}
                    >
                      <X className="h-4 w-4 text-gray-500" />
                    </button>
                  )}
                </div>
                
                <Select
                  value={filterStatus}
                  onValueChange={(value) => setFilterStatus(value as any)}
                >
                  <SelectTrigger className="w-full sm:w-[180px] bg-gray-50">
                    <div className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      <SelectValue placeholder="Filter by status" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <TabsContent value="all" className="mt-0">
              <Card>
                <CardHeader className="border-b border-gray-100">
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    Smart Passes
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <PassApproval 
                    passes={filteredPasses || []} 
                    isLoading={isLoading} 
                    onPassUpdated={handleRefetch}
                  />
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="pending" className="mt-0">
              <Card>
                <CardHeader className="border-b border-gray-100">
                  <CardTitle className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                      Awaiting Approval
                    </Badge>
                    <span>Pending Smart Pass Applications</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <PassApproval 
                    passes={filteredPasses || []} 
                    isLoading={isLoading} 
                    onPassUpdated={handleRefetch}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
      
      <Footer />
    </div>
  );
}