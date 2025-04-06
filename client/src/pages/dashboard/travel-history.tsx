import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Calendar, MapPin, Bus, UserRound } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Header } from "@/components/ui/layout/header";
import { Footer } from "@/components/ui/layout/footer";
import { Sidebar } from "@/components/ui/layout/sidebar";
import { useAuth } from "@/hooks/use-auth";

export default function TravelHistory() {
  const { user } = useAuth();
  const { toast } = useToast();

  const {
    data: historyItems,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["/api/travel-history/user"],
    queryFn: async () => {
      const res = await fetch("/api/travel-history/user");
      if (!res.ok) {
        throw new Error("Failed to fetch travel history");
      }
      return res.json();
    },
  });

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      );
    }

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load travel history. Please try again later.",
        variant: "destructive",
      });
      return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
          <h2 className="text-xl font-semibold text-red-500">Failed to Load History</h2>
          <p className="text-muted-foreground max-w-lg">
            Unable to load your travel history. Please try again later.
          </p>
        </div>
      );
    }

    if (!historyItems || historyItems.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
          <Calendar className="h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">No Travel History</h2>
          <p className="text-muted-foreground max-w-lg">
            You haven't traveled with Telangana RTC tickets or passes yet. Your travel records will appear here once you use your tickets or smart pass.
          </p>
        </div>
      );
    }

    // Group history items by date
    type GroupedHistoryType = Record<string, Array<typeof historyItems[0]>>;
    
    const groupedHistory = historyItems.reduce<GroupedHistoryType>((acc, item) => {
      const date = new Date(item.travelDate).toLocaleDateString();
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(item);
      return acc;
    }, {});

    return (
      <div className="space-y-6">
        {Object.entries(groupedHistory)
          .sort(([dateA, _], [dateB, __]) => new Date(dateB).getTime() - new Date(dateA).getTime())
          .map(([date, items]) => (
            <div key={date} className="space-y-3">
              <h2 className="text-lg font-medium">
                {formatDate(date)}
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <Card key={item.id} className="overflow-hidden">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">
                          {item.source} to {item.destination}
                        </CardTitle>
                        <Badge variant={item.verificationType === "pass" ? "secondary" : "default"}>
                          {item.verificationType === "pass" ? "Smart Pass" : "Ticket"}
                        </Badge>
                      </div>
                      <CardDescription>
                        {new Date(item.travelDate).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Separator />
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{item.source} - {item.destination}</span>
                        </div>
                        {item.busNumber && (
                          <div className="flex items-center gap-2">
                            <Bus className="h-4 w-4 text-muted-foreground" />
                            <span>Bus: {item.busNumber}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <UserRound className="h-4 w-4 text-muted-foreground" />
                          <span>Verified by Conductor</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <div className="flex-grow flex">
        <Sidebar />
        
        <main className="flex-grow bg-gray-100 p-6">
          <div className="container py-6 space-y-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Travel History</h1>
              <p className="text-muted-foreground">View your past travels with Telangana RTC.</p>
            </div>

            {renderContent()}
          </div>
        </main>
      </div>
      
      <Footer />
    </div>
  );
}