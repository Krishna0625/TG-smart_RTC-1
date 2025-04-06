import { useState } from "react";
import { SmartPass } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  CreditCard, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp, 
  Download,
  Calendar,
  MapPin,
  Phone,
  User
} from "lucide-react";
import QRCode from "react-qr-code";

interface PassCardProps {
  pass: SmartPass;
  detailed?: boolean;
}

export function PassCard({ pass, detailed = false }: PassCardProps) {
  const [expanded, setExpanded] = useState(detailed);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <Badge className="bg-green-100 text-green-800">
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-red-100 text-red-800">
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge className="bg-yellow-100 text-yellow-800">
            Pending
          </Badge>
        );
    }
  };

  // Format date to a readable format
  const formatDate = (dateInput: string | Date | null) => {
    if (!dateInput) return "N/A";
    
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <CreditCard className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-medium text-lg">{pass.fullName}</h3>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>
                  {pass.status === "approved" 
                    ? `Pass #${pass.passNumber}` 
                    : `Application #${pass.id}`}
                </span>
                <span>•</span>
                <span>{formatDate(pass.createdAt)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge(pass.status)}
            <button 
              className="p-1 rounded-full hover:bg-gray-100"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? (
                <ChevronUp className="h-5 w-5 text-gray-500" />
              ) : (
                <ChevronDown className="h-5 w-5 text-gray-500" />
              )}
            </button>
          </div>
        </div>
        
        {pass.status === "approved" && (
          <div className="mt-4 flex flex-col items-center space-y-4">
            {/* User Photo Display */}
            <div className="bg-white p-2 rounded-lg border border-gray-200">
              {pass.photoUrl ? (
                <img 
                  src={pass.photoUrl} 
                  alt="Pass holder" 
                  className="w-24 h-32 object-cover rounded"
                />
              ) : (
                <div className="w-24 h-32 bg-gray-200 rounded flex items-center justify-center">
                  <span className="text-gray-600 text-sm font-medium">No Photo</span>
                </div>
              )}
              <p className="text-xs text-center mt-1 font-medium">
                {pass.fullName}
              </p>
            </div>
            
            {/* QR Code Display */}
            <div className="bg-white p-3 rounded-lg border border-gray-200">
              <QRCode 
                value={`TGRTC-PASS-${pass.passNumber}`} 
                size={120}
                level="H"
                className="mx-auto"
              />
              <p className="text-xs text-center mt-2 text-gray-500">
                Scan to verify pass
              </p>
            </div>
          </div>
        )}
        
        {expanded && (
          <div className="mt-6">
            {pass.status === "rejected" && pass.rejectReason && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-start">
                <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-red-800">Application Rejected</p>
                  <p className="text-sm text-red-700">{pass.rejectReason}</p>
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start">
                <User className="h-4 w-4 text-gray-500 mt-1 mr-2" />
                <div>
                  <p className="text-sm text-gray-500">Aadhaar Number</p>
                  <p className="font-medium">{pass.aadhaarNumber}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <Phone className="h-4 w-4 text-gray-500 mt-1 mr-2" />
                <div>
                  <p className="text-sm text-gray-500">Phone Number</p>
                  <p className="font-medium">{pass.phoneNumber}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <Calendar className="h-4 w-4 text-gray-500 mt-1 mr-2" />
                <div>
                  <p className="text-sm text-gray-500">Date of Birth</p>
                  <p className="font-medium">{pass.dateOfBirth}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <MapPin className="h-4 w-4 text-gray-500 mt-1 mr-2" />
                <div>
                  <p className="text-sm text-gray-500">District</p>
                  <p className="font-medium">{pass.district}</p>
                </div>
              </div>
            </div>
            
            <div className="mt-4 flex items-start">
              <MapPin className="h-4 w-4 text-gray-500 mt-1 mr-2" />
              <div>
                <p className="text-sm text-gray-500">Address</p>
                <p className="font-medium">{pass.address}, {pass.pincode}</p>
              </div>
            </div>
            
            {pass.status === "approved" && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start">
                    <Calendar className="h-4 w-4 text-gray-500 mt-1 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">Issued Date</p>
                      <p className="font-medium">{formatDate(pass.issuedDate)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <Calendar className="h-4 w-4 text-gray-500 mt-1 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">Expiry Date</p>
                      <p className="font-medium">{formatDate(pass.expiryDate)}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {detailed && pass.status === "approved" && (
              <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
                <Button className="flex-1 flex items-center justify-center">
                  <Download className="mr-2 h-4 w-4" />
                  Download Digital Pass
                </Button>
                <Button variant="outline" className="flex-1">
                  Request Physical Card
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
