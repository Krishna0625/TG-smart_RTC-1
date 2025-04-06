import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { QRModal } from "@/components/ticket/qr-modal";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  RadioGroup,
  RadioGroupItem
} from "@/components/ui/radio-group";
import { Loader2 } from "lucide-react";
import { insertTicketSchema } from "@shared/schema";

// Extend the schema with more validation
const ticketFormSchema = insertTicketSchema.extend({
  source: z.string().min(1, "Source is required"),
  destination: z.string().min(1, "Destination is required"),
  journeyDate: z.string().min(1, "Journey date is required"),
  passengerType: z.enum(["adult", "child", "senior"], {
    required_error: "Passenger type is required",
  }),
  numberOfPassengers: z.coerce.number().min(1).max(6),
  fare: z.number().min(0),
  phoneNumber: z.string().min(10, "Phone number is required").max(15),
});

type TicketFormValues = z.infer<typeof ticketFormSchema>;

type LocationOption = {
  value: string;
  label: string;
};

const locations: LocationOption[] = [
  { value: "hyderabad", label: "Hyderabad" },
  { value: "warangal", label: "Warangal" },
  { value: "nizamabad", label: "Nizamabad" },
  { value: "karimnagar", label: "Karimnagar" },
  { value: "adilabad", label: "Adilabad" },
  { value: "khammam", label: "Khammam" },
  { value: "nalgonda", label: "Nalgonda" },
  { value: "mahabubnagar", label: "Mahabubnagar" },
];

// Sample fare calculation - in a real app, this would come from an API
const calculateFare = (source: string, destination: string, passengerType: string, passengers: number) => {
  if (!source || !destination) {
    return {
      baseFare: 0,
      serviceCharge: 0,
      totalFare: 0
    };
  }
  
  // Basic fare calculation based on locations (simplified)
  const fareMap: Record<string, Record<string, number>> = {
    "hyderabad": {
      "warangal": 120,
      "nizamabad": 150,
      "karimnagar": 180,
      "adilabad": 220,
      "khammam": 160,
      "nalgonda": 100,
      "mahabubnagar": 110,
    },
    "warangal": {
      "hyderabad": 120,
      "nizamabad": 130,
      "karimnagar": 80,
      "adilabad": 160,
      "khammam": 100,
      "nalgonda": 140,
      "mahabubnagar": 170,
    },
    // Add other locations as needed
  };
  
  // Default fare if specific route not found
  let baseFare = 100;
  
  if (fareMap[source]?.[destination]) {
    baseFare = fareMap[source][destination];
  } else if (fareMap[destination]?.[source]) {
    baseFare = fareMap[destination][source];
  }
  
  // Apply discount based on passenger type
  let fareMultiplier = 1;
  if (passengerType === "child") {
    fareMultiplier = 0.5; // 50% for children
  } else if (passengerType === "senior") {
    fareMultiplier = 0.7; // 30% discount for seniors
  }
  
  // Calculate total fare
  const calculatedFare = Math.round(baseFare * fareMultiplier * passengers);
  const serviceCharge = 5;
  
  return {
    baseFare: calculatedFare,
    serviceCharge,
    totalFare: calculatedFare + serviceCharge
  };
};

export default function BookTicket() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [fareDetails, setFareDetails] = useState({ baseFare: 0, serviceCharge: 0, totalFare: 0 });
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<any>(null);
  
  const form = useForm<TicketFormValues>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: {
      source: "",
      destination: "",
      journeyDate: new Date().toISOString().split('T')[0], // Today's date as default
      passengerType: "adult",
      numberOfPassengers: 1,
      fare: 0,
      phoneNumber: "",
      paymentMethod: "online",
      paymentStatus: "paid",
      userId: user?.id
    },
  });
  
  // Watch form values to calculate fare
  const source = form.watch("source");
  const destination = form.watch("destination");
  const passengerType = form.watch("passengerType");
  const numberOfPassengers = form.watch("numberOfPassengers");
  const paymentMethod = form.watch("paymentMethod");
  
  // Update fare when relevant fields change
  // In a real app, this would be an API call
  // Use useEffect instead of useState
  useEffect(() => {
    if (source && destination) {
      const calculatedFare = calculateFare(source, destination, passengerType, numberOfPassengers);
      setFareDetails(calculatedFare);
      form.setValue("fare", calculatedFare.totalFare);
      
      // If offline payment is selected, set status to pending
      if (paymentMethod === "offline") {
        form.setValue("paymentStatus", "pending");
      } else {
        form.setValue("paymentStatus", "paid");
      }
    }
  }, [source, destination, passengerType, numberOfPassengers, paymentMethod, form]);
  
  const bookMutation = useMutation({
    mutationFn: async (data: TicketFormValues) => {
      const res = await apiRequest("POST", "/api/tickets", data);
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Ticket Booked",
        description: "Your ticket has been booked successfully.",
      });
      
      // Show the ticket modal with QR code
      setCreatedTicket(data);
      setShowTicketModal(true);
      
      // Invalidate tickets query
      queryClient.invalidateQueries({ queryKey: ["/api/tickets"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Could not book your ticket. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  const onSubmit = (data: TicketFormValues) => {
    // Ensure the source and destination are different
    if (data.source === data.destination) {
      toast({
        title: "Invalid Journey",
        description: "Source and destination cannot be the same.",
        variant: "destructive",
      });
      return;
    }
    
    // Set payment status based on payment method
    data.paymentStatus = data.paymentMethod === "online" ? "paid" : "pending";
    
    // Submit form data
    bookMutation.mutate(data);
  };
  
  // Function to handle payment method change
  const handlePaymentMethodChange = (value: string) => {
    form.setValue("paymentMethod", value as "online" | "offline");
    form.setValue("paymentStatus", value === "online" ? "paid" : "pending");
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-heading font-bold text-gray-800">Book Digital Ticket</h1>
            <p className="text-gray-600">Enter journey details to generate your digital ticket</p>
          </div>
          
          <Card>
            <CardHeader className="px-6 py-4 border-b border-gray-200">
              <CardTitle className="font-heading font-semibold text-gray-800">Journey Details</CardTitle>
            </CardHeader>
            
            <CardContent className="p-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="source"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Source <span className="text-red-500">*</span>
                          </FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select Source" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {locations.map((location) => (
                                <SelectItem 
                                  key={location.value} 
                                  value={location.value}
                                  disabled={location.value === destination}
                                >
                                  {location.label}
                                </SelectItem>
                              ))}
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
                          <FormLabel>
                            Destination <span className="text-red-500">*</span>
                          </FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select Destination" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {locations.map((location) => (
                                <SelectItem 
                                  key={location.value} 
                                  value={location.value}
                                  disabled={location.value === source}
                                >
                                  {location.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="journeyDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Journey Date <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="date"
                              min={new Date().toISOString().split('T')[0]} // Cannot select past dates
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="passengerType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Passenger Type <span className="text-red-500">*</span>
                          </FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select Passenger Type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="adult">Adult</SelectItem>
                              <SelectItem value="child">Child (5-12 years)</SelectItem>
                              <SelectItem value="senior">Senior Citizen (60+ years)</SelectItem>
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
                          <FormLabel>
                            Number of Passengers <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="number"
                              min="1"
                              max="6"
                            />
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
                          <FormLabel>
                            Phone Number <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="tel"
                              placeholder="Enter phone number for ticket SMS"
                            />
                          </FormControl>
                          <FormDescription>
                            We'll send ticket details to this number
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="font-medium text-gray-800 mb-3">Fare Details</h3>
                    <div className="flex justify-between mb-2 text-sm">
                      <span>Base Fare</span>
                      <span>₹{fareDetails.baseFare.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between mb-2 text-sm">
                      <span>Service Charge</span>
                      <span>₹{fareDetails.serviceCharge.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-medium pt-2 border-t border-gray-200">
                      <span>Total Amount</span>
                      <span>₹{fareDetails.totalFare.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-gray-800 mb-3">Payment Method</h3>
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <RadioGroup
                              onValueChange={handlePaymentMethodChange}
                              defaultValue={field.value}
                              className="grid grid-cols-1 md:grid-cols-2 gap-4"
                            >
                              <div className="flex items-center space-x-2 border border-gray-200 p-4 rounded-lg cursor-pointer hover:bg-gray-50">
                                <RadioGroupItem value="online" id="online" />
                                <label htmlFor="online" className="cursor-pointer flex-1">
                                  <div className="ml-2">
                                    <span className="font-medium text-gray-800 block">Online Payment</span>
                                    <span className="text-xs text-gray-500">Pay now using UPI, Card, etc.</span>
                                  </div>
                                </label>
                              </div>
                              <div className="flex items-center space-x-2 border border-gray-200 p-4 rounded-lg cursor-pointer hover:bg-gray-50">
                                <RadioGroupItem value="offline" id="offline" />
                                <label htmlFor="offline" className="cursor-pointer flex-1">
                                  <div className="ml-2">
                                    <span className="font-medium text-gray-800 block">Pay to Conductor</span>
                                    <span className="text-xs text-gray-500">Pay in cash during your journey</span>
                                  </div>
                                </label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="mt-8 flex justify-end">
                    <Button 
                      type="button" 
                      variant="outline"
                      className="mr-3"
                      onClick={() => form.reset()}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      disabled={bookMutation.isPending}
                    >
                      {bookMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        paymentMethod === "online" ? "Proceed to Payment" : "Book Ticket"
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
          
          {/* Ticket Modal with QR Code */}
          {showTicketModal && createdTicket && (
            <QRModal 
              ticket={createdTicket} 
              onClose={() => setShowTicketModal(false)} 
            />
          )}
        </main>
      </div>
      
      <Footer />
    </div>
  );
}
