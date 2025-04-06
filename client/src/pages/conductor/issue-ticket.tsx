import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Ticket,
  Send,
  Loader2,
  Phone,
  Route as RouteIcon,
  Map,
  Bus,
  Calendar,
  UserPlus,
  CreditCard,
  Package,
  ArrowRight
} from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import QRCode from "react-qr-code";

const issueTicketSchema = z.object({
  passengerName: z.string().min(1, "Passenger name is required"),
  phoneNumber: z.string().min(10, "Enter a valid phone number").max(15),
  source: z.string().min(1, "Source location is required"),
  destination: z.string().min(1, "Destination is required"),
  busNumber: z.string().min(1, "Bus number is required"),
  passengerType: z.enum(["adult", "child", "senior", "womenPass"]),
  numberOfPassengers: z.coerce.number().int().min(1).max(10),
  paymentMethod: z.enum(["cash", "upi", "card"]),
});

type IssueTicketFormValues = z.infer<typeof issueTicketSchema>;

export default function IssueTicket() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [issuedTicket, setIssuedTicket] = useState<any>(null);
  
  const form = useForm<IssueTicketFormValues>({
    resolver: zodResolver(issueTicketSchema),
    defaultValues: {
      passengerName: "",
      phoneNumber: "",
      source: "",
      destination: "",
      busNumber: "",
      passengerType: "adult",
      numberOfPassengers: 1,
      paymentMethod: "cash",
    },
  });
  
  const issueMutation = useMutation({
    mutationFn: async (data: IssueTicketFormValues) => {
      const res = await apiRequest("POST", "/api/conductor/issue-ticket", data);
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Ticket Issued Successfully",
        description: `Ticket number: ${data.ticketNumber}`,
      });
      
      setIssuedTicket(data);
      setIsSuccessDialogOpen(true);
      
      // Reset form
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Issue Ticket",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const onSubmit = (data: IssueTicketFormValues) => {
    issueMutation.mutate(data);
  };
  
  // Calculate fare based on source, destination and passenger type
  const calculateFare = () => {
    const source = form.watch("source");
    const destination = form.watch("destination");
    const passengerType = form.watch("passengerType");
    const numberOfPassengers = form.watch("numberOfPassengers") || 1;
    
    if (!source || !destination) return 0;
    
    // Base fare logic (simplified for demo)
    let baseFare = 40; // Default base fare
    
    // Route specific pricing
    if ((source === "hyderabad" && destination === "warangal") || 
        (source === "warangal" && destination === "hyderabad")) {
      baseFare = 120;
    } else if ((source === "hyderabad" && destination === "karimnagar") || 
              (source === "karimnagar" && destination === "hyderabad")) {
      baseFare = 160;
    } else if ((source === "hyderabad" && destination === "nizamabad") || 
              (source === "nizamabad" && destination === "hyderabad")) {
      baseFare = 140;
    }
    
    // Passenger type discounts
    let finalFare = baseFare;
    if (passengerType === "child") {
      finalFare = baseFare * 0.5; // 50% discount for children
    } else if (passengerType === "senior") {
      finalFare = baseFare * 0.7; // 30% discount for seniors
    } else if (passengerType === "womenPass") {
      finalFare = 0; // Free for women with pass
    }
    
    // Multiply by number of passengers (except for women with pass)
    if (passengerType !== "womenPass") {
      finalFare = finalFare * numberOfPassengers;
    }
    
    return finalFare;
  };
  
  const renderFare = () => {
    const fare = calculateFare();
    return `₹${fare.toFixed(2)}`;
  };
  
  // Get location label
  const getLocationLabel = (locationId: string) => {
    const locations: Record<string, string> = {
      hyderabad: "Hyderabad",
      warangal: "Warangal",
      karimnagar: "Karimnagar",
      nizamabad: "Nizamabad",
      adilabad: "Adilabad",
      khammam: "Khammam",
      nalgonda: "Nalgonda",
      mahbubnagar: "Mahbubnagar",
      medak: "Medak",
      rangareddy: "Rangareddy",
    };
    return locations[locationId] || locationId.charAt(0).toUpperCase() + locationId.slice(1);
  };
  
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-heading font-bold text-gray-800">Issue New Ticket</h1>
            <p className="text-gray-600">Create digital tickets for cash-paying passengers</p>
          </div>
          
          <Card className="max-w-4xl mx-auto">
            <CardHeader className="bg-gray-50 border-b border-gray-200">
              <CardTitle className="flex items-center text-xl font-heading font-semibold text-gray-800">
                <Ticket className="h-5 w-5 mr-2 text-primary" />
                Ticket Information
              </CardTitle>
              <CardDescription>
                Enter passenger and journey details to issue a new ticket
              </CardDescription>
            </CardHeader>
            
            <CardContent className="p-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Passenger Information */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium border-b pb-2">Passenger Details</h3>
                      
                      <FormField
                        control={form.control}
                        name="passengerName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Passenger Name</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Enter passenger name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="phoneNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Enter phone number" />
                            </FormControl>
                            <FormDescription>
                              Ticket details will be sent to this number
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="passengerType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Passenger Type</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select passenger type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="adult">Adult</SelectItem>
                                <SelectItem value="child">Child (below 12 years)</SelectItem>
                                <SelectItem value="senior">Senior Citizen (above 60)</SelectItem>
                                <SelectItem value="womenPass">Women with Smart Pass</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="numberOfPassengers"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Number of Passengers</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min={1}
                                max={10}
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    {/* Journey Information */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium border-b pb-2">Journey Details</h3>
                      
                      <FormField
                        control={form.control}
                        name="busNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Bus Number</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Enter bus number" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="source"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>From</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select source location" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="hyderabad">Hyderabad</SelectItem>
                                <SelectItem value="warangal">Warangal</SelectItem>
                                <SelectItem value="karimnagar">Karimnagar</SelectItem>
                                <SelectItem value="nizamabad">Nizamabad</SelectItem>
                                <SelectItem value="adilabad">Adilabad</SelectItem>
                                <SelectItem value="khammam">Khammam</SelectItem>
                                <SelectItem value="nalgonda">Nalgonda</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="destination"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>To</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select destination" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="hyderabad">Hyderabad</SelectItem>
                                <SelectItem value="warangal">Warangal</SelectItem>
                                <SelectItem value="karimnagar">Karimnagar</SelectItem>
                                <SelectItem value="nizamabad">Nizamabad</SelectItem>
                                <SelectItem value="adilabad">Adilabad</SelectItem>
                                <SelectItem value="khammam">Khammam</SelectItem>
                                <SelectItem value="nalgonda">Nalgonda</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="paymentMethod"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Payment Method</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select payment method" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="cash">Cash</SelectItem>
                                <SelectItem value="upi">UPI</SelectItem>
                                <SelectItem value="card">Card</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  
                  {/* Fare Calculation */}
                  <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">Total Fare</h3>
                        <div className="text-sm text-gray-500">
                          {form.watch("source") && form.watch("destination") ? (
                            <span className="flex items-center mt-1">
                              {getLocationLabel(form.watch("source"))}
                              <ArrowRight className="mx-1 h-3 w-3" />
                              {getLocationLabel(form.watch("destination"))}
                            </span>
                          ) : (
                            "Enter journey details to calculate fare"
                          )}
                        </div>
                      </div>
                      <div className="text-2xl font-bold text-primary">{renderFare()}</div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-4">
                    <Button 
                      variant="outline" 
                      type="button"
                      onClick={() => form.reset()}
                    >
                      Reset
                    </Button>
                    <Button 
                      type="submit"
                      disabled={issueMutation.isPending}
                    >
                      {issueMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Issuing Ticket...
                        </>
                      ) : (
                        <>
                          <Ticket className="mr-2 h-4 w-4" />
                          Issue Ticket
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </main>
      </div>
      
      <Footer />
      
      {/* Success Dialog */}
      {issuedTicket && (
        <Dialog open={isSuccessDialogOpen} onOpenChange={setIsSuccessDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center">Ticket Issued Successfully</DialogTitle>
              <DialogDescription className="text-center">
                {issuedTicket.message ? issuedTicket.message : 
                 "Ticket has been created successfully."}
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex flex-col items-center justify-center p-4">
              <div className="bg-white p-3 rounded-md border shadow-sm mb-4">
                <QRCode
                  value={`TGRTC-TKT-${issuedTicket.ticketNumber}`}
                  size={150}
                  level="H"
                />
              </div>
              
              <div className="text-center mb-4">
                <h3 className="text-lg font-bold">{issuedTicket.passengerName}</h3>
                <p className="text-sm text-gray-500">{issuedTicket.phoneNumber}</p>
              </div>
              
              <div className="w-full space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Ticket #:</span>
                  <span className="font-medium">{issuedTicket.ticketNumber}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Journey:</span>
                  <span className="font-medium">
                    {getLocationLabel(issuedTicket.source)} → {getLocationLabel(issuedTicket.destination)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Bus #:</span>
                  <span className="font-medium">{issuedTicket.busNumber}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Fare:</span>
                  <span className="font-medium">₹{issuedTicket.fare.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button className="w-full" onClick={() => setIsSuccessDialogOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}