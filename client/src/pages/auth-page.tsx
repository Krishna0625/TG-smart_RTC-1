import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  userType: z.enum(["generalPassenger", "womenPassenger", "conductor", "admin"]),
  rememberMe: z.boolean().optional(),
});

const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  role: z.enum(["generalPassenger", "womenPassenger", "conductor", "admin"]),
  username: z.string().min(4, "Username must be at least 4 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(1, "Confirm your password"),
  aadhaar: z.string().optional(),
  employeeId: z.string().optional(),
  accessCode: z.string().optional(),
  district: z.string().optional(),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms and conditions" }),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
}).refine(
  (data) => !(data.role === "womenPassenger" && !data.aadhaar),
  {
    message: "Aadhaar number is required for women passengers",
    path: ["aadhaar"],
  }
).refine(
  (data) => !(data.role === "conductor" && !data.employeeId),
  {
    message: "Employee ID is required for conductors",
    path: ["employeeId"],
  }
).refine(
  (data) => !(data.role === "admin" && !data.accessCode),
  {
    message: "Access code is required for administrators",
    path: ["accessCode"],
  }
);

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const { user, loginMutation, registerMutation } = useAuth();
  
  // IMPORTANT: Never return in the middle of a component before all hook calls
  // are made, or React will throw "rendered fewer hooks than expected" error
  let redirectPath = "";
  
  if (user) {
    switch (user.role) {
      case "womenPassenger":
        redirectPath = "/dashboard/women";
        break;
      case "generalPassenger":
        redirectPath = "/dashboard/passenger";
        break;
      case "conductor":
        redirectPath = "/dashboard/conductor";
        break;
      case "admin":
        redirectPath = "/dashboard/admin";
        break;
      default:
        redirectPath = "/";
        break;
    }
  }
  
  // Login form
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      userType: "generalPassenger",
      rememberMe: false,
    },
  });

  // Register form
  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      phone: "",
      role: "generalPassenger",
      username: "",
      password: "",
      confirmPassword: "",
      aadhaar: "",
      employeeId: "",
      accessCode: "",
      district: "",
      termsAccepted: false as unknown as true, // Initialize as false, but will be checked before submission
    },
  });

  const onLoginSubmit = (data: LoginFormValues) => {
    loginMutation.mutate({
      username: data.username,
      password: data.password,
      // userType is mapped to role in the backend
    });
  };

  const onRegisterSubmit = (data: RegisterFormValues) => {
    const { confirmPassword, termsAccepted, ...userData } = data;
    registerMutation.mutate(userData);
  };

  // Watch the role field to show/hide conditional fields
  const userRole = registerForm.watch("role");
  const showAadhaar = userRole === "womenPassenger";
  const showEmployeeId = userRole === "conductor";
  const showAccessCode = userRole === "admin";
  const showDistrict = userRole === "conductor" || userRole === "admin";

  // Add the redirect here after all hooks have been called
  if (redirectPath) {
    return <Redirect to={redirectPath} />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex items-center justify-center p-4 md:p-6 bg-gray-100">
        <div className="w-full max-w-lg">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Tabs */}
            <div className="bg-gray-50 flex border-b">
              <button 
                className={`flex-1 py-3 text-center border-b-2 font-medium transition-colors ${
                  activeTab === "login" 
                    ? "border-primary text-primary" 
                    : "border-transparent text-gray-600 hover:text-primary hover:bg-gray-100"
                }`}
                onClick={() => setActiveTab("login")}
              >
                Login
              </button>
              <button 
                className={`flex-1 py-3 text-center border-b-2 font-medium transition-colors ${
                  activeTab === "register" 
                    ? "border-primary text-primary" 
                    : "border-transparent text-gray-600 hover:text-primary hover:bg-gray-100"
                }`}
                onClick={() => setActiveTab("register")}
              >
                Register
              </button>
            </div>
            
            {/* Login Form */}
            {activeTab === "login" && (
              <div className="p-6">
                <h2 className="text-2xl font-heading font-semibold text-gray-800 mb-6">Welcome Back</h2>
                
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="userType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>User Type</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select user type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="generalPassenger">General Passenger</SelectItem>
                              <SelectItem value="womenPassenger">Women Passenger</SelectItem>
                              <SelectItem value="conductor">Conductor</SelectItem>
                              <SelectItem value="admin">Administrator</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={loginForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>User ID</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="Phone Number / Email / Aadhaar" 
                            />
                          </FormControl>
                          <p className="text-xs text-gray-500 mt-1">
                            Enter your registered phone number, email, or Aadhaar (for women passengers)
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="password" 
                              placeholder="Enter your password" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex items-center justify-between">
                      <FormField
                        control={loginForm.control}
                        name="rememberMe"
                        render={({ field }) => (
                          <div className="flex items-center space-x-2">
                            <Checkbox 
                              id="rememberMe" 
                              checked={field.value} 
                              onCheckedChange={field.onChange}
                            />
                            <label 
                              htmlFor="rememberMe" 
                              className="text-sm text-gray-700 cursor-pointer"
                            >
                              Remember me
                            </label>
                          </div>
                        )}
                      />
                      
                      <a href="#" className="text-sm text-primary hover:text-primary-dark">
                        Forgot password?
                      </a>
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={loginMutation.isPending}
                    >
                      {loginMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Logging in...
                        </>
                      ) : (
                        "Login"
                      )}
                    </Button>
                  </form>
                </Form>
              </div>
            )}
            
            {/* Registration Form */}
            {activeTab === "register" && (
              <div className="p-6">
                <h2 className="text-2xl font-heading font-semibold text-gray-800 mb-6">Create Account</h2>
                
                <Form {...registerForm}>
                  <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                    <FormField
                      control={registerForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>User Type</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select user type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="generalPassenger">General Passenger</SelectItem>
                              <SelectItem value="womenPassenger">Women Passenger</SelectItem>
                              <SelectItem value="conductor">Conductor</SelectItem>
                              <SelectItem value="admin">Administrator</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="Enter your full name" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="Enter your phone number" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    {showAadhaar && (
                      <FormField
                        control={registerForm.control}
                        name="aadhaar"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Aadhaar Number</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="Enter your Aadhaar number" 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    
                    {showEmployeeId && (
                      <FormField
                        control={registerForm.control}
                        name="employeeId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Employee ID</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="Enter your RTC employee ID" 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    
                    {showAccessCode && (
                      <FormField
                        control={registerForm.control}
                        name="accessCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Access Code</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="Enter your administrator access code" 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    
                    {showDistrict && (
                      <FormField
                        control={registerForm.control}
                        name="district"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>District</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select your district" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="hyderabad">Hyderabad</SelectItem>
                                <SelectItem value="rangareddy">Rangareddy</SelectItem>
                                <SelectItem value="medchal">Medchal</SelectItem>
                                <SelectItem value="warangal">Warangal</SelectItem>
                                <SelectItem value="karimnagar">Karimnagar</SelectItem>
                                <SelectItem value="nizamabad">Nizamabad</SelectItem>
                                <SelectItem value="khammam">Khammam</SelectItem>
                                <SelectItem value="nalgonda">Nalgonda</SelectItem>
                                <SelectItem value="adilabad">Adilabad</SelectItem>
                                <SelectItem value="mahabubnagar">Mahabubnagar</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    
                    <FormField
                      control={registerForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="Create a username" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="password" 
                              placeholder="Create a strong password" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="password" 
                              placeholder="Confirm your password" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="termsAccepted"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="text-sm text-gray-700">
                              I agree to the <a href="#" className="text-primary">terms and conditions</a>
                            </FormLabel>
                            <FormMessage />
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={registerMutation.isPending}
                    >
                      {registerMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating Account...
                        </>
                      ) : (
                        "Create Account"
                      )}
                    </Button>
                  </form>
                </Form>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
