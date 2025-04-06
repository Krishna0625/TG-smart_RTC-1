import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check, X, Eye } from "lucide-react";

import type { SmartPass } from "@shared/schema";

export function PassApproval() {
  const { toast } = useToast();
  const [selectedPass, setSelectedPass] = useState<SmartPass | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const {
    data: pendingPasses,
    isLoading,
    error,
  } = useQuery<SmartPass[]>({
    queryKey: ["/api/smart-pass/pending"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const approveMutation = useMutation({
    mutationFn: async (passId: number) => {
      const res = await apiRequest(
        "PUT",
        `/api/smart-pass/${passId}/approve`,
        {},
      );
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Pass Approved",
        description: "The smart pass has been approved successfully.",
      });

      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/smart-pass/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/smart-pass"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/analytics"] });

      // Close any open dialogs
      setIsDetailsOpen(false);
      setSelectedPass(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Approval Failed",
        description: error.message || "Failed to approve the smart pass.",
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({
      passId,
      reason,
    }: {
      passId: number;
      reason: string;
    }) => {
      const res = await apiRequest("PUT", `/api/smart-pass/${passId}/reject`, {
        reason,
      });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Pass Rejected",
        description: "The smart pass has been rejected.",
      });

      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/smart-pass/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/smart-pass"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/analytics"] });

      // Close any open dialogs and reset form
      setIsRejectOpen(false);
      setSelectedPass(null);
      setRejectReason("");
    },
    onError: (error: Error) => {
      toast({
        title: "Rejection Failed",
        description: error.message || "Failed to reject the smart pass.",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (pass: SmartPass) => {
    approveMutation.mutate(pass.id);
  };

  const handleReject = () => {
    if (!selectedPass) return;

    if (!rejectReason.trim()) {
      toast({
        title: "Reason Required",
        description: "Please provide a reason for rejection.",
        variant: "destructive",
      });
      return;
    }

    rejectMutation.mutate({
      passId: selectedPass.id,
      reason: rejectReason,
    });
  };

  const openRejectDialog = (pass: SmartPass) => {
    setSelectedPass(pass);
    setIsRejectOpen(true);
  };

  const openDetailsDialog = (pass: SmartPass) => {
    setSelectedPass(pass);
    setIsDetailsOpen(true);
  };

  // Format date for display
  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Failed to load pending applications</p>
      </div>
    );
  }

  if (!pendingPasses || pendingPasses.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
          <Check className="h-6 w-6 text-green-500" />
        </div>
        <h3 className="text-lg font-medium mb-1">No Pending Applications</h3>
        <p className="text-gray-500">
          All smart pass applications have been processed.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Application ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>District</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pendingPasses.map((pass) => (
              <TableRow key={pass.id} className="hover:bg-gray-50">
                <TableCell className="font-medium">
                  APP{String(pass.id).padStart(6, "0")}
                </TableCell>
                <TableCell>{pass.fullName}</TableCell>
                <TableCell>{pass.district}</TableCell>
                <TableCell>{formatDate(pass.createdAt)}</TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-1 h-8"
                      onClick={() => openDetailsDialog(pass)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      <span>Review</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-green-600 hover:text-green-800 hover:bg-green-50 p-1 h-8"
                      onClick={() => handleApprove(pass)}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      <span>Approve</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-800 hover:bg-red-50 p-1 h-8"
                      onClick={() => openRejectDialog(pass)}
                    >
                      <X className="h-4 w-4 mr-1" />
                      <span>Reject</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pass Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Smart Pass Application Review</DialogTitle>
            <DialogDescription>
              Review the application details before approving or rejecting.
            </DialogDescription>
          </DialogHeader>

          {selectedPass && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <p className="text-sm font-medium">Application ID:</p>
                <p className="col-span-3">
                  APP{String(selectedPass.id).padStart(6, "0")}
                </p>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <p className="text-sm font-medium">Full Name:</p>
                <p className="col-span-3">{selectedPass.fullName}</p>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <p className="text-sm font-medium">Aadhaar Number:</p>
                <p className="col-span-3">{selectedPass.aadhaarNumber}</p>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <p className="text-sm font-medium">Phone Number:</p>
                <p className="col-span-3">{selectedPass.phoneNumber}</p>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <p className="text-sm font-medium">Date of Birth:</p>
                <p className="col-span-3">{selectedPass.dateOfBirth}</p>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <p className="text-sm font-medium">Address:</p>
                <p className="col-span-3">{selectedPass.address}</p>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <p className="text-sm font-medium">District:</p>
                <p className="col-span-3">{selectedPass.district}</p>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <p className="text-sm font-medium">Pincode:</p>
                <p className="col-span-3">{selectedPass.pincode}</p>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <p className="text-sm font-medium">Date Applied:</p>
                <p className="col-span-3">
                  {formatDate(selectedPass.createdAt)}
                </p>
              </div>

              {selectedPass.photoUrl && (
                <div className="grid grid-cols-4 items-start gap-4">
                  <p className="text-sm font-medium">Photo:</p>
                  <div className="col-span-3">
                    <Badge variant="outline" className="mb-2">
                      Photo ID
                    </Badge>
                    <div className="h-24 w-24 bg-gray-100 rounded flex items-center justify-center">
                      <span className="text-xs text-gray-500">
                        Photo Preview
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex space-x-2 sm:space-x-0">
            <Button
              variant="outline"
              className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
              onClick={() => {
                setIsDetailsOpen(false);
                if (selectedPass) {
                  openRejectDialog(selectedPass);
                }
              }}
            >
              <X className="mr-2 h-4 w-4" />
              Reject
            </Button>
            <Button
              onClick={() => selectedPass && handleApprove(selectedPass)}
              disabled={approveMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {approveMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Check className="mr-2 h-4 w-4" />
              )}
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Reason Dialog */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Smart Pass Application</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this application.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <Textarea
              placeholder="Enter reason for rejection"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={rejectMutation.isPending}
            >
              {rejectMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                "Confirm Rejection"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
