import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "@/hooks/use-auth";
import AuthPage from "@/pages/auth-page";
import HomePage from "@/pages/home-page";
import { ProtectedRoute } from "@/lib/protected-route";
import PassengerDashboard from "@/pages/dashboard/passenger-dashboard";
import WomenDashboard from "@/pages/dashboard/women-dashboard";
import ConductorDashboard from "@/pages/dashboard/conductor-dashboard";
import AdminDashboard from "@/pages/dashboard/admin-dashboard";
import TravelHistory from "@/pages/dashboard/travel-history";
import ApplySmartPass from "@/pages/smart-pass/apply";
import SmartPassStatus from "@/pages/smart-pass/status";
import BookTicket from "@/pages/ticket/book";
import ViewTickets from "@/pages/ticket/view";
import TicketHistory from "@/pages/ticket/history";
import IssueTicket from "@/pages/conductor/issue-ticket";
import AdminSmartPasses from "@/pages/admin/smart-passes";
import AdminAnalytics from "@/pages/admin/analytics";
import AdminUsers from "@/pages/admin/users";
import AdminFraudDetection from "@/pages/admin/fraud-detection";
import SeedDataPage from "@/pages/admin/seed-data";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/" component={HomePage} />
      
      {/* Passenger Dashboard Routes */}
      <ProtectedRoute 
        path="/dashboard/passenger" 
        roles={["generalPassenger"]} 
        component={PassengerDashboard} 
      />
      
      {/* Women Passenger Dashboard Routes */}
      <ProtectedRoute 
        path="/dashboard/women" 
        roles={["womenPassenger"]} 
        component={WomenDashboard} 
      />
      
      {/* Conductor Dashboard Routes */}
      <ProtectedRoute 
        path="/dashboard/conductor" 
        roles={["conductor"]} 
        component={ConductorDashboard} 
      />
      
      {/* Admin Dashboard Routes */}
      <ProtectedRoute 
        path="/dashboard/admin" 
        roles={["admin"]} 
        component={AdminDashboard} 
      />
      
      {/* Smart Pass Routes */}
      <ProtectedRoute 
        path="/smart-pass/apply" 
        roles={["womenPassenger"]} 
        component={ApplySmartPass} 
      />
      <ProtectedRoute 
        path="/smart-pass/status" 
        roles={["womenPassenger"]} 
        component={SmartPassStatus} 
      />
      
      {/* Ticket Routes */}
      <ProtectedRoute 
        path="/tickets/book" 
        roles={["generalPassenger", "womenPassenger"]} 
        component={BookTicket} 
      />
      <ProtectedRoute 
        path="/tickets/view" 
        roles={["generalPassenger", "womenPassenger"]} 
        component={ViewTickets} 
      />
      <ProtectedRoute 
        path="/tickets/history" 
        roles={["generalPassenger", "womenPassenger"]} 
        component={TicketHistory} 
      />
      
      {/* Travel History Routes */}
      <ProtectedRoute 
        path="/dashboard/travel-history" 
        roles={["generalPassenger", "womenPassenger", "admin"]} 
        component={TravelHistory} 
      />
      
      {/* Conductor Routes */}
      <ProtectedRoute 
        path="/conductor/issue-ticket" 
        roles={["conductor"]} 
        component={IssueTicket} 
      />
      
      {/* Admin Module Routes */}
      <ProtectedRoute 
        path="/admin/smart-passes" 
        roles={["admin"]} 
        component={AdminSmartPasses} 
      />
      <ProtectedRoute 
        path="/admin/analytics" 
        roles={["admin"]} 
        component={AdminAnalytics} 
      />
      <ProtectedRoute 
        path="/admin/users" 
        roles={["admin"]} 
        component={AdminUsers} 
      />
      <ProtectedRoute 
        path="/admin/fraud-detection" 
        roles={["admin"]} 
        component={AdminFraudDetection} 
      />
      <ProtectedRoute 
        path="/admin/seed-data" 
        roles={["admin"]} 
        component={SeedDataPage} 
      />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
