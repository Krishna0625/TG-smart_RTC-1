import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function SeedDataPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [seedResults, setSeedResults] = useState<string | null>(null);

  const handleSeedData = async () => {
    setIsLoading(true);
    setSeedResults(null);
    
    try {
      const response = await apiRequest("POST", "/api/seed");
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Success!",
          description: "Test data has been successfully seeded.",
          variant: "default",
        });
        
        setSeedResults(JSON.stringify(data, null, 2));
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to seed test data.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error seeding data:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred while seeding data.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold mb-8">Seed Test Data</h1>
      
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Generate Test Data</CardTitle>
          <CardDescription>
            This will create sample users, tickets, passes, travel history, and fraud alerts for testing purposes.
            Only available in development mode.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            <strong>Warning:</strong> This operation will add new data to the database. Use with caution.
          </p>
        </CardContent>
        <CardFooter>
          <Button 
            onClick={handleSeedData} 
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 
                Seeding Data...
              </>
            ) : (
              "Seed Test Data"
            )}
          </Button>
        </CardFooter>
      </Card>
      
      {seedResults && (
        <Card>
          <CardHeader>
            <CardTitle>Seed Results</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-md overflow-auto max-h-[400px] text-xs">
              {seedResults}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}