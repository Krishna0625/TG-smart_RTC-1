import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { insertSmartPassSchema } from "@shared/schema";

// Extend the schema with more validation
const smartPassFormSchema = insertSmartPassSchema
  .extend({
    aadhaarNumber: z.string()
      .min(12, "Aadhaar number must be 12 digits")
      .max(12, "Aadhaar number must be 12 digits")
      .regex(/^\d+$/, "Aadhaar number must contain only digits"),
    phoneNumber: z.string()
      .min(10, "Phone number must be at least 10 digits")
      .regex(/^\d+$/, "Phone number must contain only digits"),
    pincode: z.string()
      .min(6, "Pincode must be 6 digits")
      .max(6, "Pincode must be 6 digits")
      .regex(/^\d+$/, "Pincode must contain only digits"),
    photoUrl: z.string().optional(),
  });

type SmartPassFormValues = z.infer<typeof smartPassFormSchema>;

const districts = [
  "Hyderabad",
  "Warangal",
  "Nizamabad",
  "Karimnagar",
  "Adilabad",
  "Khammam",
  "Nalgonda",
  "Mahabubnagar",
  "Rangareddy",
  "Medak"
];

export default function ApplySmartPass() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  
  const form = useForm<SmartPassFormValues>({
    resolver: zodResolver(smartPassFormSchema),
    defaultValues: {
      aadhaarNumber: "",
      fullName: user?.name || "",
      phoneNumber: user?.phone || "",
      dateOfBirth: "",
      address: "",
      district: "",
      pincode: "",
      photoUrl: "",
    },
  });
  
  const applyMutation = useMutation({
    mutationFn: async (data: SmartPassFormValues) => {
      const res = await apiRequest("POST", "/api/smart-pass/apply", data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Application Submitted",
        description: "Your smart pass application has been submitted successfully.",
      });
      
      // Reset form and invalidate queries
      form.reset();
      setPhotoPreview(null);
      queryClient.invalidateQueries({ queryKey: ["/api/smart-pass"] });
      
      // Redirect to status page
      window.location.href = "/smart-pass/status";
    },
    onError: (error: Error) => {
      toast({
        title: "Application Failed",
        description: error.message || "Could not submit your application. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  const onSubmit = (data: SmartPassFormValues) => {
    applyMutation.mutate(data);
  };
  
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Convert the selected file to a data URL for preview and storage
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setPhotoPreview(dataUrl);
        // Store the actual data URL for the API request
        form.setValue("photoUrl", dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-heading font-bold text-gray-800">Smart Pass Application</h1>
            <p className="text-gray-600">Complete the form below to apply for your RTC Smart Pass</p>
          </div>
          
          <Card>
            <CardHeader className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <CardTitle className="font-heading font-semibold text-gray-800">Personal Details</CardTitle>
                <div className="flex items-center">
                  <span className="text-xs font-medium text-gray-500 mr-2">Application Progress:</span>
                  <div className="w-32 bg-gray-200 rounded-full h-2.5">
                    <div className="bg-primary h-2.5 rounded-full" style={{ width: "25%" }}></div>
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="aadhaarNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Aadhaar Number <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="Enter 12 digit Aadhaar number" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Full Name <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="As per Aadhaar" 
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
                              placeholder="Enter 10-digit mobile number" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="dateOfBirth"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Date of Birth <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="md:col-span-2">
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Residential Address <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <Textarea 
                                {...field} 
                                placeholder="Enter your full address"
                                rows={3}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="district"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            District <span className="text-red-500">*</span>
                          </FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select District" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {districts.map((district) => (
                                <SelectItem key={district} value={district}>
                                  {district}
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
                      name="pincode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Pincode <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="6-digit PIN code"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="md:col-span-2">
                      <FormField
                        control={form.control}
                        name="photoUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Photo Upload <span className="text-red-500">*</span>
                            </FormLabel>
                            <div className="flex items-center justify-center w-full">
                              <label htmlFor="photoUpload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                                {photoPreview ? (
                                  <div className="h-full w-full flex items-center justify-center">
                                    <img 
                                      src={photoPreview} 
                                      alt="Photo preview" 
                                      className="h-28 object-cover rounded"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <svg 
                                      xmlns="http://www.w3.org/2000/svg" 
                                      className="w-8 h-8 text-gray-400 mb-2" 
                                      fill="none" 
                                      viewBox="0 0 24 24" 
                                      stroke="currentColor"
                                    >
                                      <path 
                                        strokeLinecap="round" 
                                        strokeLinejoin="round" 
                                        strokeWidth={2} 
                                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" 
                                      />
                                    </svg>
                                    <p className="mb-2 text-sm text-gray-500">
                                      <span className="font-medium">Click to upload</span> or drag and drop
                                    </p>
                                    <p className="text-xs text-gray-500">Passport-sized photo (JPG or PNG)</p>
                                  </div>
                                )}
                                <input 
                                  id="photoUpload" 
                                  type="file" 
                                  accept="image/*" 
                                  className="hidden"
                                  onChange={handlePhotoChange} 
                                />
                              </label>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  
                  <div className="mt-8 flex justify-end">
                    <Button 
                      type="button" 
                      variant="outline"
                      className="mr-3"
                    >
                      Save as Draft
                    </Button>
                    <Button 
                      type="submit"
                      disabled={applyMutation.isPending}
                    >
                      {applyMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Application"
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
    </div>
  );
}
