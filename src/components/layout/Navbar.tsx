import React, { useState } from "react";
import { PublicPage } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { Sparkles, Menu, X, ArrowRight, LayoutDashboard, LogOut } from "lucide-react";
import { Button } from "../ui/Button";

interface NavbarProps {
  currentPage: PublicPage | "dashboard";
  onNavigate: (page: PublicPage | "dashboard") => void;
  onOpenDashboard?: () => void;
}

export function Navbar({ currentPage, onNavigate, onOpenDashboard }: NavbarProps) {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks: { label: string; page: PublicPage }[] = [
    { label: "Home", page: "home" },
    { label: "Features", page: "features" },
    { label: "How It Works", page: "how-it-works" },
    { label: "Pricing", page: "pricing" },
    { label: "FAQ", page: "faq" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#0A0A0B]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          id="nav-logo"
          onClick={() => onNavigate("home")}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <div className="w-3 h-3 bg-white rounded-full"></div>
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
              Spark <span className="text-indigo-400 font-semibold">AI Visibility</span>
            </span>
            <span className="text-[10px] text-slate-500 font-medium tracking-wide">AEO · GEO · SEO</span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = currentPage === link.page;
            return (
              <button
                key={link.page}
                id={`nav-link-${link.page}`}
                onClick={() => onNavigate(link.page)}
                className={`px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  isActive
                    ? "text-white bg-white/5 border border-white/10 font-semibold"
                    : "text-slate-400 hover:text-white hover:bg-white/5 font-medium"
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Desktop Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2.5">
              <Button
                id="nav-dashboard-btn"
                variant="primary"
                size="sm"
                icon={<LayoutDashboard className="w-3.5 h-3.5" />}
                onClick={() => onNavigate("dashboard")}
              >
                Dashboard
              </Button>
              <button
                id="nav-logout-btn"
                onClick={() => logout()}
                className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                id="nav-login-btn"
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("login")}
              >
                Log In
              </Button>
              <Button
                id="nav-register-btn"
                variant="primary"
                size="sm"
                icon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={() => onNavigate("register")}
              >
                Get Started Free
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          id="nav-mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-slate-400 hover:text-white md:hidden rounded-lg hover:bg-white/5"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0A0A0B] px-4 pt-3 pb-5 space-y-3">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.page}
                onClick={() => {
                  onNavigate(link.page);
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                  currentPage === link.page
                    ? "bg-white/5 border border-white/10 text-white font-semibold"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-white/5 flex flex-col gap-2">
            {user ? (
              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => {
                  onNavigate("dashboard");
                  setMobileMenuOpen(false);
                }}
              >
                Open Dashboard
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    onNavigate("login");
                    setMobileMenuOpen(false);
                  }}
                >
                  Log In
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    onNavigate("register");
                    setMobileMenuOpen(false);
                  }}
                >
                  Get Started Free
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
