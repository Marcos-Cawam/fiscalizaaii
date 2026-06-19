import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import AppLayout from "@/components/layout/AppLayout";
import Home from "./pages/Home";
import MapPage from "./pages/MapPage";
import ReportsList from "./pages/ReportsList";
import NewReport from "./pages/NewReport";
import ReportDetail from "./pages/ReportDetail";
import Themes from "./pages/Themes";
import ThemeDetail from "./pages/ThemeDetail";
import NeighborhoodDetail from "./pages/NeighborhoodDetail";
import Panorama from "./pages/Panorama";
import Legislative from "./pages/Legislative";
import About from "./pages/About";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/mapa" element={<MapPage />} />
              <Route path="/denuncias" element={<ReportsList />} />
              <Route path="/denuncias/nova" element={<NewReport />} />
              <Route path="/denuncias/:id" element={<ReportDetail />} />
              <Route path="/temas" element={<Themes />} />
              <Route path="/temas/:slug" element={<ThemeDetail />} />
              <Route path="/bairro/:slug" element={<NeighborhoodDetail />} />
              <Route path="/panorama" element={<Panorama />} />
              <Route path="/legislativo" element={<Legislative />} />
              <Route path="/sobre" element={<About />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/perfil" element={<Profile />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
