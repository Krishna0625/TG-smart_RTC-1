import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Loader2, XCircle, Camera, QrCode, FileText } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
} from "@/components/ui/card";
import { 
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { SmartPass, Ticket } from "@shared/schema";
import { ConductorQRDisplay } from "@/components/ticket/conductor-qr-display";

interface AdminScannerProps {
  type: "ticket" | "pass";
  onClose: () => void;
}

export function AdminScanner({ type, onClose }: AdminScannerProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(true);
  const [idInput, setIdInput] = useState("");
  const [scanMode, setScanMode] = useState<"manual" | "camera">("manual");
  const [scanResult, setScanResult] = useState<any>(null);
  const [videoRef, setVideoRef] = useState<HTMLVideoElement | null>(null);
  const [showQRCodeForDemo, setShowQRCodeForDemo] = useState(false);
  
  // For QR code scanning - only initializes the camera without auto-scanning
  useEffect(() => {
    if (scanMode === "camera" && videoRef) {
      const startCamera = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "environment" } 
          });
          if (videoRef) {
            videoRef.srcObject = stream;
          }
          
          // Note: In a real implementation, we would use a proper QR code scanner library
          // like 'jsQR' or 'html5-qrcode' here to scan actual QR codes
          // For now, we only initialize the camera without automatic detection
          
        } catch (error) {
          toast({
            title: "Camera Error",
            description: "Unable to access camera. Please use manual entry.",
            variant: "destructive"
          });
          setScanMode("manual");
        }
      };
      
      startCamera();
      
      return () => {
        // Cleanup camera access when component unmounts
        if (videoRef?.srcObject) {
          const stream = videoRef.srcObject as MediaStream;
          stream.getTracks().forEach(track => track.stop());
        }
      };
    }
  }, [scanMode, videoRef, toast]);
  
  // Function to simulate scanning the QR code from the camera
  const handleCameraScan = () => {
    // Use the test QR code values from ConductorQRDisplay component
    const qrValue = type === "pass" ? "TGRTC-PASS-123456" : "TGRTC-TCKT-789012";
    
    // Set the input value and perform verification
    setIdInput(qrValue);
    
    if (type === "pass") {
      verifyPassMutation.mutate(qrValue);
    } else {
      verifyTicketMutation.mutate(qrValue);
    }
  };

  const verifyPassMutation = useMutation({
    mutationFn: async (passNumber: string) => {
      const res = await apiRequest("POST", "/api/admin/verify-pass", {
        passNumber,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      setScanResult(data);
      toast({
        title: data.valid ? "Valid Pass" : "Invalid Pass",
        description: data.message,
        variant: data.valid ? "default" : "destructive",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Verification Failed",
        description: error.message || "Could not verify the pass.",
        variant: "destructive",
      });
    },
  });
  
  const verifyTicketMutation = useMutation({
    mutationFn: async (ticketNumber: string) => {
      const res = await apiRequest("POST", "/api/admin/verify-ticket", {
        ticketNumber,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      setScanResult(data);
      toast({
        title: data.valid ? "Valid Ticket" : "Invalid Ticket",
        description: data.message,
        variant: data.valid ? "default" : "destructive",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Verification Failed",
        description: error.message || "Could not verify the ticket.",
        variant: "destructive",
      });
    },
  });

  const handleVerify = () => {
    if (!idInput.trim()) {
      toast({
        title: "Input Required",
        description: `Please enter a ${type === "pass" ? "pass" : "ticket"} number.`,
        variant: "destructive",
      });
      return;
    }
    
    if (type === "pass") {
      verifyPassMutation.mutate(idInput);
    } else {
      verifyTicketMutation.mutate(idInput);
    }
  };
  
  const renderQRScanner = () => {
    return (
      <div className="flex flex-col items-center space-y-4">
        <div className="relative border-2 border-dashed border-gray-300 rounded-lg overflow-hidden w-full aspect-video bg-gray-50">
          <video 
            ref={setVideoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-48 h-48 border-2 border-primary rounded-lg opacity-70" />
          </div>
        </div>
        <p className="text-sm text-gray-500">Position the QR code within the frame</p>
        
        <div className="flex gap-2 w-full">
          {/* Button to simulate scanning */}
          <Button 
            variant="default" 
            onClick={handleCameraScan}
            className="mt-2 flex-1"
          >
            <Camera className="h-4 w-4 mr-2" />
            Scan Now
          </Button>
          
          {/* Button to display test QR code */}
          <Button 
            variant="outline" 
            onClick={() => setShowQRCodeForDemo(true)}
            className="mt-2 flex-1"
          >
            <QrCode className="h-4 w-4 mr-2" />
            Show Test QR Code
          </Button>
        </div>
      </div>
    );
  };
  
  const renderManualEntry = () => {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Input
            placeholder={`Enter ${type === "pass" ? "pass" : "ticket"} number manually`}
            value={idInput}
            onChange={(e) => setIdInput(e.target.value)}
          />
          <Button
            onClick={handleVerify}
            disabled={verifyPassMutation.isPending || verifyTicketMutation.isPending}
            className="shrink-0"
          >
            {verifyPassMutation.isPending || verifyTicketMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Verify"
            )}
          </Button>
        </div>
      </div>
    );
  };
  
  const renderScanContent = () => {
    if (scanMode === "camera") {
      return renderQRScanner();
    } else {
      return renderManualEntry();
    }
  };
  
  const renderVerificationResult = () => {
    // For valid pass
    if (scanResult?.valid && type === "pass") {
      const pass = scanResult.pass as SmartPass;
      return (
        <div className="space-y-4">
          <Alert className="bg-green-50 border-green-200">
            <Check className="h-4 w-4 text-green-500" />
            <AlertTitle>Pass Verification Successful</AlertTitle>
            <AlertDescription>
              {pass.fullName}'s pass is valid until {new Date(pass.expiryDate).toLocaleDateString()}
            </AlertDescription>
          </Alert>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Pass Details</CardTitle>
            </CardHeader>
            <CardContent className="pb-0">
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Pass Number</TableCell>
                    <TableCell>{pass.passNumber}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Full Name</TableCell>
                    <TableCell>{pass.fullName}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Pass Type</TableCell>
                    <TableCell>{"Women Free Pass"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Issue Date</TableCell>
                    <TableCell>{new Date(pass.createdAt instanceof Date ? pass.createdAt : Date.now()).toLocaleDateString()}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Expiry Date</TableCell>
                    <TableCell>{new Date(pass.expiryDate ? pass.expiryDate : Date.now()).toLocaleDateString()}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Status</TableCell>
                    <TableCell>
                      <Badge variant={pass.status === "approved" ? "default" : "destructive"} className={pass.status === "approved" ? "bg-green-50 text-green-700 border-green-200" : ""}>
                        {pass.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    // For valid ticket
    if (scanResult?.valid && type === "ticket") {
      const ticket = scanResult.ticket as Ticket;
      return (
        <div className="space-y-4">
          <Alert className="bg-green-50 border-green-200">
            <Check className="h-4 w-4 text-green-500" />
            <AlertTitle>Ticket Verification Successful</AlertTitle>
            <AlertDescription>
              Ticket #{ticket.ticketNumber} is valid
            </AlertDescription>
          </Alert>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Ticket Details</CardTitle>
            </CardHeader>
            <CardContent className="pb-0">
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Ticket Number</TableCell>
                    <TableCell>{ticket.ticketNumber}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Journey</TableCell>
                    <TableCell>{ticket.source} to {ticket.destination}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Journey Date</TableCell>
                    <TableCell>{new Date(ticket.journeyDate).toLocaleDateString()}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Passenger Type</TableCell>
                    <TableCell>{ticket.passengerType}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Fare</TableCell>
                    <TableCell>₹{ticket.fare}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Payment Status</TableCell>
                    <TableCell>
                      <Badge variant={ticket.paymentStatus === "paid" ? "default" : "outline"} className={ticket.paymentStatus === "paid" ? "bg-green-50 text-green-700 border-green-200" : ticket.paymentStatus === "pending" ? "bg-amber-50 text-amber-800 border-amber-400" : ""}>
                        {ticket.paymentStatus}
                      </Badge>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Payment Method</TableCell>
                    <TableCell>{ticket.paymentMethod}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    // For invalid pass/ticket
    if (scanResult && !scanResult.valid) {
      return (
        <Alert variant="destructive" className="border-red-300">
          <XCircle className="h-5 w-5" />
          <AlertTitle className="font-semibold text-red-800">Verification Failed</AlertTitle>
          <AlertDescription className="text-red-700">{scanResult.message}</AlertDescription>
        </Alert>
      );
    }
    
    return null;
  };
  
  const handleClose = () => {
    setOpen(false);
    onClose();
  };

  return (
    <>
      {/* QR Code display for testing purposes */}
      {showQRCodeForDemo && (
        <ConductorQRDisplay 
          type={type} 
          onClose={() => setShowQRCodeForDemo(false)} 
        />
      )}
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {type === "pass" ? "Smart Pass Scanner" : "Ticket Scanner"}
            </DialogTitle>
            <DialogDescription>
              {type === "pass" 
                ? "Verify a passenger's smart pass by scanning the QR code or entering the pass number manually." 
                : "Verify a passenger's ticket by scanning the QR code or entering the ticket number manually."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <Tabs defaultValue="manual" className="w-full" onValueChange={(value) => setScanMode(value as any)}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="manual">
                  <FileText className="w-4 h-4 mr-2" />
                  Manual Entry
                </TabsTrigger>
                <TabsTrigger value="camera">
                  <Camera className="w-4 h-4 mr-2" />
                  Scan QR Code
                </TabsTrigger>
              </TabsList>
              <TabsContent value="manual" className="pt-4">
                {renderManualEntry()}
              </TabsContent>
              <TabsContent value="camera" className="pt-4">
                {renderQRScanner()}
              </TabsContent>
            </Tabs>
            
            {renderVerificationResult()}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}