import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Processing from "./pages/Processing.tsx";
import Ranking from "./pages/Ranking.tsx";
import CandidateDetail from "./pages/CandidateDetail.tsx";
import Comparison from "./pages/Comparison.tsx";
import Chatbot from "./pages/Chatbot.tsx";
import Report from "./pages/Report.tsx";
import DashboardLayout from "./components/DashboardLayout.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/processing" element={<Processing />} />
          <Route element={<DashboardLayout />}>
            <Route path="/ranking" element={<Ranking />} />
            <Route path="/candidate/:id" element={<CandidateDetail />} />
            <Route path="/compare" element={<Comparison />} />
            <Route path="/chatbot" element={<Chatbot />} />
            <Route path="/report" element={<Report />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
