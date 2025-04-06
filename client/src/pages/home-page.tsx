import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Button } from "@/components/ui/button";
import { ChevronRight, CreditCard, Ticket, CheckCircle } from "lucide-react";

export default function HomePage() {
  const { user } = useAuth();

  const getDashboardLink = () => {
    if (!user) return "/auth";
    
    switch (user.role) {
      case "womenPassenger":
        return "/dashboard/women";
      case "generalPassenger":
        return "/dashboard/passenger";
      case "conductor":
        return "/dashboard/conductor";
      case "admin":
        return "/dashboard/admin";
      default:
        return "/";
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-primary text-white py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl">
              <h1 className="text-3xl md:text-5xl font-bold font-heading mb-6">
                Telangana RTC Smart Pass & Digital Ticketing System
              </h1>
              <p className="text-lg md:text-xl mb-8 text-white/90">
                Convenient, paperless, and secure bus travel for all passengers across Telangana with our digital solutions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href={getDashboardLink()}>
                  <Button className="bg-white text-primary hover:bg-gray-100 text-base px-6 py-6">
                    {user ? "Go to Dashboard" : "Login / Register"}
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="#about">
                  <Button variant="outline" className="border-white text-white hover:bg-white/10 text-base px-6 py-6">
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
        
        {/* Features Section */}
        <section className="py-16 bg-white" id="about">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold font-heading mb-4">Our Smart Services</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Transforming how you travel with Telangana RTC through our innovative digital solutions.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-gray-50 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <CreditCard className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">Women's Smart Pass</h3>
                <p className="text-gray-600 mb-4">
                  Special smart passes for women passengers with easy application and verification process.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                    <span className="text-sm">Simple online application</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                    <span className="text-sm">Digital and physical card options</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                    <span className="text-sm">Quick QR verification</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Ticket className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">Digital Ticketing</h3>
                <p className="text-gray-600 mb-4">
                  Purchase and manage your bus tickets digitally without the need for paper tickets.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                    <span className="text-sm">Book tickets in advance</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                    <span className="text-sm">Multiple payment options</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                    <span className="text-sm">Digital QR-based tickets</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-primary" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 4.75L19.25 9L12 13.25L4.75 9L12 4.75Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
                    <path d="M9.25 12L4.75 15L12 19.25L19.25 15L14.6722 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-3">Seamless Verification</h3>
                <p className="text-gray-600 mb-4">
                  Easy verification process for conductors and secure travel for passengers.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                    <span className="text-sm">Quick scan verification</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                    <span className="text-sm">Fraud prevention measures</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                    <span className="text-sm">Real-time status updates</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
        
        {/* How It Works Section */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold font-heading mb-4">How It Works</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Our digital platform makes bus travel easier and more convenient for everyone.
              </p>
            </div>
            
            <div className="max-w-4xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">1</div>
                  <h3 className="text-xl font-bold mb-2">Register</h3>
                  <p className="text-gray-600">
                    Create an account as a passenger, choose your user type, and set up your profile.
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">2</div>
                  <h3 className="text-xl font-bold mb-2">Apply or Book</h3>
                  <p className="text-gray-600">
                    Women can apply for smart passes while all passengers can book digital tickets.
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">3</div>
                  <h3 className="text-xl font-bold mb-2">Travel</h3>
                  <p className="text-gray-600">
                    Show your QR code to the conductor, enjoy your journey, and track your travel history.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* CTA Section */}
        <section className="py-16 bg-primary text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold font-heading mb-4">Ready to Get Started?</h2>
            <p className="text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of passengers who are already enjoying the benefits of our digital platform.
            </p>
            <Link href={getDashboardLink()}>
              <Button className="bg-white text-primary hover:bg-gray-100 text-base px-8 py-6">
                {user ? "Go to Dashboard" : "Register Now"}
              </Button>
            </Link>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}
