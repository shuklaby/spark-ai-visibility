import React, { useState } from "react";
import { DashboardPage } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useWebsites } from "../../context/WebsiteContext";
import {
  CreditCard,
  Zap,
  Check,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Clock
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

export function BillingPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { profile } = useAuth();
  const { websites, audits } = useWebsites();
  const [selectedPlan, setSelectedPlan] = useState<string>(profile?.plan || "starter");
  const [upgrading, setUpgrading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleUpgrade = (plan: string) => {
    setUpgrading(true);
    setTimeout(() => {
      setSelectedPlan(plan);
      setUpgrading(false);
      setSuccessMsg(`Your subscription has been updated to the ${plan.toUpperCase()} plan.`);
      setTimeout(() => setSuccessMsg(""), 4000);
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Subscription & Usage Billing
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your Spark AI Visibility tier, audit quotas, and organization licenses.
          </p>
        </div>

        <Badge variant="primary" size="md">
          Active Tier: {selectedPlan.toUpperCase()}
        </Badge>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
          <Check className="w-4 h-4" /> {successMsg}
        </div>
      )}

      {/* Usage Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="space-y-2 p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Website Properties</span>
            <span className="font-bold text-white">{websites.length} / 5</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-indigo-500 h-full rounded-full"
              style={{ width: `${Math.min((websites.length / 5) * 100, 100)}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400">4 slots remaining in current plan</p>
        </Card>

        <Card className="space-y-2 p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">AI Deep Audits (This Month)</span>
            <span className="font-bold text-cyan-400">{audits.length} / 250</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-cyan-400 h-full rounded-full"
              style={{ width: `${Math.min((audits.length / 250) * 100, 100)}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400">Powered by Gemini 2.5 Flash</p>
        </Card>

        <Card className="space-y-2 p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Team Seats</span>
            <span className="font-bold text-emerald-400">1 / 5</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-emerald-400 h-full rounded-full" style={{ width: "20%" }} />
          </div>
          <p className="text-[10px] text-slate-400">Role-based access enabled</p>
        </Card>
      </div>

      {/* Plans Matrix */}
      <Card className="space-y-6">
        <CardHeader
          title="Available Plans"
          subtitle="Upgrade your account to unlock additional website slots and enterprise crawler infrastructure"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              id: "starter",
              name: "Starter",
              price: "$49",
              desc: "For single brands & small businesses",
              features: ["1 Website Property", "25 Deep AI Audits / mo", "AEO Citation Simulator", "Basic Schema Generator"],
            },
            {
              id: "pro",
              name: "Growth & Pro",
              price: "$149",
              popular: true,
              desc: "For fast-growing companies & marketing teams",
              features: ["5 Website Properties", "Unlimited Deep Audits", "Full AEO + GEO Engine", "AI Content Studio", "5 Competitor Trackers"],
            },
            {
              id: "enterprise",
              name: "Enterprise",
              price: "$399",
              desc: "For agencies & large digital publishers",
              features: ["Unlimited Properties", "Dedicated AI Crawler Bot", "White-label Client Reports", "Raw API Access", "24/7 SLA"],
            },
          ].map((p) => {
            const isCurrent = selectedPlan === p.id;
            return (
              <div
                key={p.id}
                className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 ${
                  p.popular ? "bg-indigo-950/20 border-indigo-500/50" : "bg-slate-950/60 border-slate-800"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">{p.name}</h3>
                    {p.popular && <Badge variant="primary">Popular</Badge>}
                  </div>
                  <p className="text-xs text-slate-400">{p.desc}</p>
                  <p className="text-2xl font-extrabold text-white pt-2">{p.price} <span className="text-xs text-slate-400 font-normal">/ mo</span></p>

                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    {p.features.map((f, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-2 text-xs text-slate-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  id={`plan-btn-${p.id}`}
                  variant={isCurrent ? "secondary" : p.popular ? "glow" : "primary"}
                  size="sm"
                  className="w-full"
                  disabled={isCurrent}
                  onClick={() => handleUpgrade(p.id)}
                  loading={upgrading && !isCurrent}
                >
                  {isCurrent ? "Current Plan" : "Switch to " + p.name}
                </Button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
