import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Home, Shield } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="panel-tactical p-12 text-center max-w-2xl">
        <div className="mb-6">
          <AlertTriangle className="h-20 w-20 text-destructive mx-auto mb-4 animate-tactical-pulse" />
          <h1 className="text-6xl font-tactical-bold text-destructive mb-2">404</h1>
          <h2 className="text-2xl font-tactical-bold text-foreground mb-4">ACCESS DENIED</h2>
        </div>
        
        <div className="bg-destructive/10 border border-destructive/30 p-6 rounded-sm mb-6">
          <p className="text-lg font-tactical text-foreground mb-2">CLASSIFIED ROUTE NOT FOUND</p>
          <p className="text-sm font-tactical text-muted-foreground">
            The requested tactical endpoint <span className="text-destructive font-tactical-bold">{location.pathname}</span> does not exist in the system database.
          </p>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-center space-x-4 text-xs font-tactical text-muted-foreground">
            <Shield className="h-4 w-4 text-primary" />
            <span>SECURITY LEVEL: ALPHA</span>
            <div className="w-2 h-2 bg-destructive rounded-full animate-tactical-pulse"></div>
            <span>UNAUTHORIZED ACCESS LOGGED</span>
          </div>
          
          <Button 
            onClick={() => window.location.href = '/'}
            className="btn-tactical"
          >
            <Home className="h-4 w-4 mr-2" />
            RETURN TO COMMAND CENTER
          </Button>
        </div>
        
        <div className="mt-8 text-xs font-tactical text-muted-foreground">
          <p>If you believe this is an error, contact system administrator</p>
          <p className="text-primary">ADMIN_001@mrv-tactical.mil</p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
