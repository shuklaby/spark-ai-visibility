import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { WebsiteProvider, useWebsites } from "./context/WebsiteContext";
import { PublicPage, DashboardPage } from "./types";

// Public Pages
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { HomePage } from "./pages/public/HomePage";
import { FeaturesPage } from "./pages/public/FeaturesPage";
import { PricingPage } from "./pages/public/PricingPage";
import { HowItWorksPage } from "./pages/public/HowItWorksPage";
import { FaqPage } from "./pages/public/FaqPage";
import { LoginPage } from "./pages/public/LoginPage";
import { RegisterPage } from "./pages/public/RegisterPage";
import { ForgotPasswordPage } from "./pages/public/ForgotPasswordPage";

// Dashboard Pages
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { OverviewPage } from "./pages/dashboard/OverviewPage";
import { MyWebsitesPage } from "./pages/dashboard/MyWebsitesPage";
import { AuditPage } from "./pages/dashboard/AuditPage";
import { AeoPage } from "./pages/dashboard/AeoPage";
import { GeoPage } from "./pages/dashboard/GeoPage";
import { SeoPage } from "./pages/dashboard/SeoPage";
import { ContentStudioPage } from "./pages/dashboard/ContentStudioPage";
import { QueryGeneratorPage } from "./pages/dashboard/QueryGeneratorPage";
import { SchemaPage } from "./pages/dashboard/SchemaPage";
import { CompetitorsPage } from "./pages/dashboard/CompetitorsPage";
import { AiVisibilityPage } from "./pages/dashboard/AiVisibilityPage";
import { ReportsPage } from "./pages/dashboard/ReportsPage";
import { BillingPage } from "./pages/dashboard/BillingPage";
import { SettingsPage } from "./pages/dashboard/SettingsPage";

function AppContent() {
  const { user, loading: authLoading } = useAuth();
  const [publicPage, setPublicPage] = useState<PublicPage>("home");
  const [dashboardPage, setDashboardPage] = useState<DashboardPage>("overview");
  const [viewMode, setViewMode] = useState<"public" | "dashboard">("public");

  // Sync viewMode when auth state changes
  useEffect(() => {
    if (user && viewMode === "public" && (publicPage === "login" || publicPage === "register")) {
      setViewMode("dashboard");
    }
  }, [user, publicPage, viewMode]);

  const handleNavigatePublic = (page: PublicPage | "dashboard") => {
    if (page === "dashboard") {
      if (user) {
        setViewMode("dashboard");
      } else {
        setPublicPage("login");
      }
    } else {
      setViewMode("public");
      setPublicPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNavigateDashboard = (page: DashboardPage) => {
    setDashboardPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAuditRequestFromHome = (url: string) => {
    if (user) {
      setViewMode("dashboard");
      setDashboardPage("my-websites");
    } else {
      setPublicPage("register");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-xs">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Initializing Spark AI Visibility...</span>
        </div>
      </div>
    );
  }

  // If in Dashboard View
  if (viewMode === "dashboard") {
    // If not authenticated, prompt login
    if (!user) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col text-slate-100">
          <Navbar
            currentPage={publicPage}
            onNavigate={handleNavigatePublic}
            onOpenDashboard={() => handleNavigatePublic("dashboard")}
          />
          <div className="flex-1">
            <LoginPage onNavigate={handleNavigatePublic} />
          </div>
          <Footer onNavigate={handleNavigatePublic} />
        </div>
      );
    }

    return (
      <DashboardLayout
        currentPage={dashboardPage}
        onNavigate={handleNavigateDashboard}
        onExitToPublic={() => setViewMode("public")}
      >
        {dashboardPage === "overview" && <OverviewPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "my-websites" && <MyWebsitesPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "audit" && <AuditPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "aeo" && <AeoPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "geo" && <GeoPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "seo" && <SeoPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "content-studio" && <ContentStudioPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "query-generator" && <QueryGeneratorPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "schema" && <SchemaPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "competitors" && <CompetitorsPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "ai-visibility" && <AiVisibilityPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "reports" && <ReportsPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "billing" && <BillingPage onNavigate={handleNavigateDashboard} />}
        {dashboardPage === "settings" && <SettingsPage onNavigate={handleNavigateDashboard} />}
      </DashboardLayout>
    );
  }

  // Public View
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      <Navbar
        currentPage={publicPage}
        onNavigate={handleNavigatePublic}
        onOpenDashboard={() => {
          if (user) {
            setViewMode("dashboard");
          } else {
            setPublicPage("login");
          }
        }}
      />

      <main className="flex-1">
        {publicPage === "home" && (
          <HomePage
            onNavigate={handleNavigatePublic}
            onAuditRequest={handleAuditRequestFromHome}
          />
        )}
        {publicPage === "features" && <FeaturesPage onNavigate={handleNavigatePublic} />}
        {publicPage === "pricing" && <PricingPage onNavigate={handleNavigatePublic} />}
        {publicPage === "how-it-works" && <HowItWorksPage onNavigate={handleNavigatePublic} />}
        {publicPage === "faq" && <FaqPage onNavigate={handleNavigatePublic} />}
        {publicPage === "login" && <LoginPage onNavigate={handleNavigatePublic} />}
        {publicPage === "register" && <RegisterPage onNavigate={handleNavigatePublic} />}
        {publicPage === "forgot-password" && <ForgotPasswordPage onNavigate={handleNavigatePublic} />}
      </main>

      <Footer onNavigate={handleNavigatePublic} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <WebsiteProvider>
        <AppContent />
      </WebsiteProvider>
    </AuthProvider>
  );
}
