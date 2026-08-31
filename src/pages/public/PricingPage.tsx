import React, { useState } from "react";
import { PublicPage } from "../../types";
import { Check, Zap, Sparkles, Shield, ArrowRight } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

export function PricingPage({ onNavigate }: { onNavigate: (page: PublicPage) => void }) {
  const [annual, setAnnual] = useState(true);

  const plans = [
    {
      name: "Starter",
      tagline: "For founders, creators & small businesses",
      priceMonthly: 49,
      priceAnnual: 39,
      popular: false,
      features: [
        "1 Website Property",
        "25 Deep AI Visibility Audits / mo",
        "AEO Answer Engine Simulator (Perplexity & ChatGPT)",
        "Basic GEO Local AI Overviews Tracking",
        "Automated JSON-LD Schema Generator",
        "Weekly AI Visibility Report",
        "Community Support",
      ],
    },
    {
      name: "Growth & Pro",
      tagline: "For scaling brands & digital marketing teams",
      priceMonthly: 149,
      priceAnnual: 119,
      popular: true,
      features: [
        "Up to 5 Website Properties",
        "Unlimited Deep AI Visibility Audits",
        "Complete AEO, GEO & Technical AI SEO Engine",
        "AI Content Studio (Unlimited Gemini 2.5 Suggestions)",
        "Competitor AI Share-of-Voice Tracking (5 Competitors)",
        "Full Entity Knowledge Graph & Schema Validator",
        "Daily Search & Generative AI Alerts",
        "Priority Support & Exportable PDF Reports",
      ],
    },
    {
      name: "Enterprise",
      tagline: "For agencies and large digital publishers",
      priceMonthly: 399,
      priceAnnual: 319,
      popular: false,
      features: [
        "Unlimited Website Properties",
        "Unlimited Audits & Team Seats",
        "Dedicated Custom AI Bot Crawl Infrastructure",
        "White-label Reports & Client Portals",
        "Custom Entity Graph Integration (Wikidata / Crunchbase)",
        "Raw API Access for Automated CI/CD Auditing",
        "Dedicated AI Search Strategist",
        "99.9% SLA & 24/7 Priority Support",
      ],
    },
  ];

  return (
    <div className="py-16 space-y-16">
      {/* Header */}
      <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
        <Badge variant="cyan">Transparent & Predictable Pricing</Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Invest in Tomorrow's Search Dominance
        </h1>
        <p className="text-slate-300 text-sm max-w-xl mx-auto">
          Choose the plan that fits your growth targets. All plans include full access to the triple AEO, GEO, and SEO optimization suite.
        </p>

        {/* Toggle */}
        <div className="flex items-center justify-center gap-3 pt-4">
          <span className={`text-xs font-semibold ${!annual ? "text-white" : "text-slate-400"}`}>
            Monthly
          </span>
          <button
            onClick={() => setAnnual(!annual)}
            className="w-12 h-6 rounded-full bg-slate-800 border border-slate-700 p-0.5 transition-colors relative cursor-pointer"
          >
            <div
              className={`w-5 h-5 rounded-full bg-indigo-500 transition-transform ${
                annual ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
          <div className="flex items-center gap-1.5">
            <span className={`text-xs font-semibold ${annual ? "text-white" : "text-slate-400"}`}>
              Annual
            </span>
            <Badge variant="success" size="sm">Save 20%</Badge>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {plans.map((p, idx) => {
            const price = annual ? p.priceAnnual : p.priceMonthly;
            return (
              <Card
                key={idx}
                glow={p.popular}
                className={`flex flex-col justify-between relative ${
                  p.popular ? "border-indigo-500/50 bg-slate-900" : ""
                }`}
              >
                {p.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-md">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{p.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{p.tagline}</p>
                  </div>

                  <div className="flex items-baseline gap-1 pt-2">
                    <span className="text-3xl sm:text-4xl font-extrabold text-white">
                      ${price}
                    </span>
                    <span className="text-xs text-slate-400">/ month</span>
                  </div>

                  <Button
                    variant={p.popular ? "glow" : "secondary"}
                    size="md"
                    className="w-full"
                    onClick={() => onNavigate("register")}
                    icon={<ArrowRight className="w-4 h-4" />}
                  >
                    Start Free 14-Day Trial
                  </Button>

                  <div className="pt-4 border-t border-slate-800 space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Included Capabilities:
                    </p>
                    {p.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-300">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Trust & Guarantee */}
      <div className="max-w-4xl mx-auto px-4 text-center">
        <div className="flex flex-wrap items-center justify-center gap-8 text-xs text-slate-400">
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" /> 14-Day Risk-Free Money-Back Guarantee
          </span>
          <span>•</span>
          <span>Cancel or switch plans anytime</span>
          <span>•</span>
          <span>Enterprise custom security & billing available</span>
        </div>
      </div>
    </div>
  );
}
