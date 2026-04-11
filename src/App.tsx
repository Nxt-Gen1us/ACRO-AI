import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
import Processing from "./pages/Processing";
import DashboardLayout from "./layouts/DashboardLayout";
import Ranking from "./pages/Ranking";
import CandidateDetail from "./pages/CandidateDetail";
import Comparison from "./pages/Comparison";
import Chatbot from "./pages/Chatbot";
import Report from "./pages/Report";
import UploadTest from "./pages/UploadTest";
import Agent2Test from "./pages/Agent2Test";
import Agent3Test from "./pages/Agent3Test";
import OrchestratedUpload from "./pages/OrchestratedUpload";
import JobRanking from "./pages/JobRanking";
import CandidateComparison from "./pages/CandidateComparison";
import DiagnosticPage from "./pages/DiagnosticPage";
import NotFound from "./pages/NotFound";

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
            <Route path="/comparison" element={<CandidateComparison />} />
            <Route path="/chatbot" element={<Chatbot />} />
            <Route path="/report" element={<Report />} />
            <Route path="/upload-test" element={<UploadTest />} />
            <Route path="/orchestrated" element={<OrchestratedUpload />} />
            <Route path="/job-ranking" element={<JobRanking />} />
            <Route path="/diagnostics" element={<DiagnosticPage />} />
            <Route path="/agent2-test" element={<Agent2Test />} />
            <Route path="/agent3-test" element={<Agent3Test />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
