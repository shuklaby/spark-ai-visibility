import React from "react";
import { PublicPage } from "../../types";
import { Sparkles, Shield, Cpu, Activity, ArrowUpRight } from "lucide-react";

interface FooterProps {
  onNavigate: (page: PublicPage) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#0A0A0B] text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <div className="w-3 h-3 bg-white rounded-full"></div>
              </div>
              <span className="text-sm font-bold text-white tracking-tight">
                Spark AI Visibility
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              The next-generation AI Search Optimization platform. Unify Answer Engine Optimization (AEO), Generative Engine Optimization (GEO), and technical SEO to dominate ChatGPT, Perplexity, Claude, and Google AI Overviews.
            </p>
            <div className="flex items-center gap-3 pt-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-emerald-400" /> Enterprise Firebase Security
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" /> Gemini 2.5 Flash Engine
              </span>
            </div>
          </div>

          {/* Platform Col */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Platform</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate("features")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  AEO & GEO Optimizer
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate("features")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  AI Content Studio
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate("features")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  JSON-LD Schema Graph
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate("features")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Competitor AI Gap
                </button>
              </li>
            </ul>
          </div>

          {/* Resources Col */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Resources</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate("how-it-works")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate("pricing")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Pricing Plans
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate("faq")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Frequently Asked Questions
                </button>
              </li>
              <li>
                <span className="text-slate-400 flex items-center gap-1">
                  AEO Whitepaper <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </span>
              </li>
            </ul>
          </div>

          {/* Account / Legal Col */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Access</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate("login")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Seller Sign In
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate("register")}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Create Seller Account
                </button>
              </li>
              <li>
                <button
                  id="footer-admin-login-link"
                  onClick={() => onNavigate("admin-login")}
                  className="text-amber-400/80 hover:text-amber-300 transition-colors cursor-pointer text-left flex items-center gap-1 font-medium"
                >
                  <Shield className="w-3 h-3 text-amber-400" /> Admin Portal
                </button>
              </li>
              <li>
                <span className="text-slate-400">Privacy Policy</span>
              </li>
              <li>
                <span className="text-slate-400">Terms of Service</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} Spark AI Visibility Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              All AI Search Trackers Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
