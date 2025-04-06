import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  Home, 
  CreditCard, 
  Ticket, 
  History, 
  User, 
  LogOut,
  QrCode,
  BarChart3,
  ShieldAlert,
  Users
} from "lucide-react";

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  href: string;
  active: boolean;
}

function SidebarItem({ icon, label, href, active }: SidebarItemProps) {
  return (
    <li>
      <Link 
        href={href}
        className={`flex items-center px-4 py-3 ${
          active 
            ? "bg-primary/10 text-primary border-r-4 border-primary" 
            : "text-gray-700 hover:bg-gray-100 hover:text-primary"
        }`}
      >
        <div className="w-5 text-center">{icon}</div>
        <span className="ml-3">{label}</span>
      </Link>
    </li>
  );
}

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();
  
  if (!user) return null;
  
  const handleLogout = () => {
    logoutMutation.mutate();
    if (onCloseMobile) onCloseMobile();
  };
  
  // Get user initials for the avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };
  
  // Configure sidebar items based on user role
  const sidebarItems = () => {
    const commonItems = [
      { icon: <User size={18} />, label: "Profile", href: "/profile" }
    ];
    
    if (user.role === "womenPassenger") {
      return [
        { icon: <Home size={18} />, label: "Dashboard", href: "/dashboard/women" },
        { icon: <CreditCard size={18} />, label: "Smart Pass", href: "/smart-pass/status" },
        { icon: <Ticket size={18} />, label: "Buy Ticket", href: "/tickets/book" },
        { icon: <History size={18} />, label: "Travel History", href: "/tickets/history" },
        ...commonItems
      ];
    } else if (user.role === "generalPassenger") {
      return [
        { icon: <Home size={18} />, label: "Dashboard", href: "/dashboard/passenger" },
        { icon: <Ticket size={18} />, label: "Buy Ticket", href: "/tickets/book" },
        { icon: <QrCode size={18} />, label: "My Tickets", href: "/tickets/view" },
        { icon: <History size={18} />, label: "Travel History", href: "/tickets/history" },
        ...commonItems
      ];
    } else if (user.role === "conductor") {
      return [
        { icon: <Home size={18} />, label: "Dashboard", href: "/dashboard/conductor" },
        { icon: <QrCode size={18} />, label: "Scan Ticket", href: "/conductor/scan" },
        { icon: <CreditCard size={18} />, label: "Verify Pass", href: "/conductor/verify-pass" },
        { icon: <Ticket size={18} />, label: "Issue Ticket", href: "/conductor/issue-ticket" },
        ...commonItems
      ];
    } else if (user.role === "admin") {
      return [
        { icon: <Home size={18} />, label: "Dashboard", href: "/dashboard/admin" },
        { icon: <CreditCard size={18} />, label: "Smart Passes", href: "/admin/smart-passes" },
        { icon: <Ticket size={18} />, label: "Tickets", href: "/admin/tickets" },
        { icon: <BarChart3 size={18} />, label: "Analytics", href: "/admin/analytics" },
        { icon: <ShieldAlert size={18} />, label: "Fraud Detection", href: "/admin/fraud" },
        { icon: <Users size={18} />, label: "Users", href: "/admin/users" },
        ...commonItems
      ];
    }
    
    return commonItems;
  };
  
  const sidebarClasses = mobileOpen !== undefined
    ? `fixed inset-y-0 left-0 transform ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      } w-64 bg-white border-r border-gray-200 transition-transform duration-200 ease-in-out z-30 md:translate-x-0 md:static`
    : "hidden lg:block w-64 bg-white border-r border-gray-200 flex-shrink-0";
  
  return (
    <aside className={sidebarClasses}>
      <div className="flex flex-col h-full">
        <div className="p-4 border-b">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-medium">
              <span>{getInitials(user.name)}</span>
            </div>
            <div className="ml-3">
              <p className="font-medium text-gray-800">{user.name}</p>
              <p className="text-xs text-gray-500">
                {user.role === "womenPassenger" 
                  ? "Women Passenger" 
                  : user.role === "generalPassenger"
                  ? "General Passenger"
                  : user.role === "conductor"
                  ? "Conductor"
                  : "Administrator"}
              </p>
            </div>
          </div>
        </div>
        
        <nav className="py-4 flex-grow overflow-y-auto">
          <ul>
            {sidebarItems().map(item => (
              <SidebarItem 
                key={item.label}
                icon={item.icon}
                label={item.label}
                href={item.href}
                active={location === item.href}
              />
            ))}
          </ul>
        </nav>
        
        <div className="p-4 border-t">
          <button 
            className="flex items-center text-gray-700 hover:text-primary w-full"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
          >
            <LogOut className="w-5 h-5" />
            <span className="ml-3">Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
