import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { FraudAlert } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import {
  AlertTriangle,
  CheckCircle2,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";

export function FraudAlerts() {
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const isMobile = useIsMobile();

  // Fetch fraud alerts
  const { data: fraudAlerts = [], isLoading } = useQuery({
    queryKey: ["/api/admin/fraud-alerts"],
    queryFn: async () => {
      const res = await fetch("/api/admin/fraud-alerts");
      if (!res.ok) throw new Error("Failed to fetch fraud alerts");
      return res.json() as Promise<FraudAlert[]>;
    },
  });

  // Update fraud alert status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "new" | "investigating" | "resolved" }) => {
      const res = await apiRequest("PUT", `/api/admin/fraud-alerts/${id}`, { status });
      return res.json() as Promise<FraudAlert>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/fraud-alerts"] });
      toast({
        title: "Status updated",
        description: "The fraud alert status has been updated successfully.",
      });
      setDetailsOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update status",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Manual fraud detection
  const runFraudDetectionMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await apiRequest("POST", "/api/admin/run-fraud-detection", { userId });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/fraud-alerts"] });
      toast({
        title: data.fraudDetected ? "Fraud detected" : "No fraud detected",
        description: data.message,
        variant: data.fraudDetected ? "destructive" : "default",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to run fraud detection",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleStatusChange = (status: string) => {
    if (!selectedAlert) return;
    
    updateStatusMutation.mutate({
      id: selectedAlert.id,
      status: status as "new" | "investigating" | "resolved",
    });
  };

  const handleDetailsOpen = (alert: FraudAlert) => {
    setSelectedAlert(alert);
    setDetailsOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new":
        return <Badge variant="destructive">New</Badge>;
      case "investigating":
        return <Badge variant="default" className="bg-amber-500">Investigating</Badge>;
      case "resolved":
        return <Badge variant="outline" className="border-green-500 text-green-600">Resolved</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };
  
  const getAlertIcon = (type: string) => {
    switch (type) {
      case "multipleTickets":
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case "passMisuse":
        return <ShieldAlert className="h-5 w-5 text-red-500" />;
      case "unusualPattern":
        return <Shield className="h-5 w-5 text-orange-500" />;
      default:
        return <Shield className="h-5 w-5" />;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Fraud Alerts</CardTitle>
          <CardDescription>Loading alerts...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle>Fraud Alerts</CardTitle>
            <CardDescription>Monitor and manage suspicious activities</CardDescription>
          </div>
          {!isMobile && (
            <ShieldCheck className="h-6 w-6 text-primary" />
          )}
        </CardHeader>
        <CardContent>
          {fraudAlerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <ShieldCheck className="h-12 w-12 mx-auto mb-3 text-primary/50" />
              <p>No fraud alerts found</p>
            </div>
          ) : (
            <Table>
              <TableCaption>List of detected fraud alerts</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Alert ID</TableHead>
                  {!isMobile && <TableHead>Date</TableHead>}
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fraudAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell className="font-medium">{alert.alertNumber}</TableCell>
                    {!isMobile && (
                      <TableCell>
                        {format(new Date(alert.createdAt), "MMM d, yyyy")}
                      </TableCell>
                    )}
                    <TableCell className="flex items-center gap-2">
                      {getAlertIcon(alert.type)}
                      <span className="capitalize">
                        {alert.type.replace(/([A-Z])/g, " $1").trim()}
                      </span>
                    </TableCell>
                    <TableCell>{getStatusBadge(alert.status)}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDetailsOpen(alert)}
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Alert Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Fraud Alert Details</DialogTitle>
            <DialogDescription>
              Review and update the status of this alert
            </DialogDescription>
          </DialogHeader>

          {selectedAlert && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-4 gap-2">
                <div className="font-medium">Alert ID:</div>
                <div className="col-span-3">{selectedAlert.alertNumber}</div>
                
                <div className="font-medium">Date:</div>
                <div className="col-span-3">
                  {format(new Date(selectedAlert.createdAt), "PPP")}
                </div>
                
                <div className="font-medium">Type:</div>
                <div className="col-span-3 flex items-center gap-2">
                  {getAlertIcon(selectedAlert.type)}
                  <span className="capitalize">
                    {selectedAlert.type.replace(/([A-Z])/g, " $1").trim()}
                  </span>
                </div>
                
                <div className="font-medium">User ID:</div>
                <div className="col-span-3">{selectedAlert.userId}</div>
                
                <div className="font-medium">Details:</div>
                <div className="col-span-3">{selectedAlert.details}</div>
                
                <div className="font-medium">Status:</div>
                <div className="col-span-3">
                  <Select
                    defaultValue={selectedAlert.status}
                    onValueChange={handleStatusChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="investigating">Investigating</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button 
              variant="outline" 
              onClick={() => setDetailsOpen(false)}
              className="sm:flex-1"
            >
              Cancel
            </Button>
            <Button 
              onClick={() => selectedAlert && runFraudDetectionMutation.mutate(selectedAlert.userId)}
              className="sm:flex-1"
              disabled={runFraudDetectionMutation.isPending}
            >
              <Search className="mr-2 h-4 w-4" />
              Re-analyze
            </Button>
            <Button 
              onClick={() => selectedAlert && handleStatusChange("resolved")}
              variant="default"
              className="sm:flex-1 bg-green-600 hover:bg-green-700"
              disabled={selectedAlert?.status === "resolved" || updateStatusMutation.isPending}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Resolve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}