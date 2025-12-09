import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import { Layout } from "@/components/Layout";
import { WagmiProvider } from "wagmi";
import { config } from "./config/wagmi";
import ErrorBoundary from "@/components/ErrorBoundary";
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';
import { AuthGuard } from "@/components/AuthGuard";
import { ReferralCodeHandler } from "@/components/ReferralCodeHandler";

// Landing page
import Landing from "./pages/Landing";
import HowItWorks from "./pages/HowItWorks";

// App pages
import Dashboard from "./pages/app/Dashboard";
import Referrals from "./pages/app/Referrals";
import Analytics from "./pages/app/Analytics";
import Profile from "./pages/app/Profile";

// Error page
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AppContent = () => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("bitflux-theme");
      if (saved) return saved === "dark";
      // Default to dark theme
      return true;
    }
    return true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.style.colorScheme = "dark";
      localStorage.setItem("bitflux-theme", "dark");
    } else {
      root.style.colorScheme = "light";
      localStorage.setItem("bitflux-theme", "light");
    }
  }, [isDark]);

  return (
    <AuthGuard>
      <ReferralCodeHandler />
      <Layout onThemeToggle={() => setIsDark(!isDark)} isDark={isDark}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/app/dashboard" element={<Dashboard />} />
          <Route path="/app/referrals" element={<Referrals />} />
          <Route path="/app/analytics" element={<Analytics />} />
          <Route path="/app/profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </AuthGuard>
  );
};

const App = () => (
  <ErrorBoundary>
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AppContent />
            </BrowserRouter>
          </TooltipProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </ErrorBoundary>
);

createRoot(document.getElementById("root")!).render(<App />);
