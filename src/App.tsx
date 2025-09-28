import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import OptimizationPage from "./pages/OptimizationPage";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import Phases from "./pages/Phases";
import DataPipeline from "./components/DataPipeline";
import SmartEnergyDashboard from "./components/SmartEnergyDashboard";
import { MessageProcessing } from "./components/pipeline";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/phases" element={<Phases />} />
          <Route path="/dashboard" element={<AnalyticsDashboard />} />
          <Route path="/optimize" element={<OptimizationPage />} />
          <Route path="/main-dashboard" element={<Dashboard />} />
          <Route path="/pipeline" element={<DataPipeline />} />
          <Route path="/energy" element={<SmartEnergyDashboard />} />
          <Route path="/processing" element={<MessageProcessing />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
