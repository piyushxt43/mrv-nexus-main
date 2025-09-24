import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { TacticalLayout } from "./components/TacticalLayout";
import { initializeData } from "./utils/localStorage";

// Pages
import Dashboard from "./pages/Dashboard";
import FarmerNetwork from "./pages/FarmerNetwork";
import FieldOperations from "./pages/FieldOperations";
import FieldReport from "./pages/FieldReport";
import MapViewer from "./pages/MapViewer";
import RemoteSensing from "./pages/RemoteSensing";
import CarbonCredits from "./pages/CarbonCredits";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // Initialize default data on first load
    initializeData();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <TacticalLayout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/farmers" element={<FarmerNetwork />} />
              <Route path="/field-ops" element={<FieldOperations />} />
              <Route path="/field-report" element={<FieldReport />} />
              <Route path="/map-viewer" element={<MapViewer />} />
              <Route path="/remote-sensing" element={<RemoteSensing />} />
              <Route path="/carbon-credits" element={<CarbonCredits />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </TacticalLayout>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
