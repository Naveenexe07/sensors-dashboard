import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SensorProvider } from "@/context/SensorContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import Index from "./pages/Index.tsx";
import SensorDetail from "./pages/SensorDetail.tsx";
import Sensors from "./pages/Sensors.tsx";
import Anomalies from "./pages/Anomalies.tsx";
import Analytics from "./pages/Analytics.tsx";
import ModelStatus from "./pages/ModelStatus.tsx";
import Security from "./pages/Security.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <SensorProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/sensors" element={<Sensors />} />
              <Route path="/anomalies" element={<Anomalies />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/model" element={<ModelStatus />} />
              <Route path="/security" element={<Security />} />
              <Route path="/sensor/:sensorId" element={<SensorDetail />} />
            </Route>
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </SensorProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
