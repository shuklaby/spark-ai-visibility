import React, { useState } from "react";
import { PublicPage, SubscriptionPlanType, SubscriptionStatus } from "../../types";
import { Check, Zap, Sparkles, Shield, ArrowRight, CheckCircle2, AlertTriangle, HelpCircle, FileText } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { SUBSCRIPTION_PLANS, getPlanConfig, formatINR } from "../../config/plans";
import { useAuth } from "../../context/AuthContext";
import { RazorpayCheckoutModal } from "../../components/modals/RazorpayCheckoutModal";

export function PricingPage({ onNavigate }: { onNavigate: (page: PublicPage | "dashboard") => void }) {
  const { user, profile, subscriptionStatus, updateSubscription } = useAuth();
  const [annual, setAnnual] = useState(true);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<SubscriptionPlanType>("growth");
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentPlanId = (profile?.plan || "free").toLowerCase() as SubscriptionPlanType;
  const currentPlanConfig = getPlanConfig(currentPlanId);

  const planTierOrder: Record<SubscriptionPlanType, number> = {
    free: 0,
    starter: 1,
    growth: 2,
    pro: 3,
    agency: 4,
  };

  const currentLevel = planTierOrder[currentPlanId] ?? 0;

  const handlePlanAction = (targetPlanId: SubscriptionPlanType) => {
    if (!user) {
      onNavigate("register");
      return;
    }

    if (targetPlanId === currentPlanId) {
      onNavigate("dashboard");
      return;
    }

    setSelectedPlanForCheckout(targetPlanId);
    setCheckoutModalOpen(true);
  };

  const handleCancelSubscription = async () => {
    if (!user) return;
    setCancelling(true);
    try {
      const res = await fetch("/api/billing/cancel-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          reason: cancelReason,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to cancel subscription on server");
      }

      await updateSubscription(currentPlanId, "cancelled");
      setIsCancelModalOpen(false);
      setToastMessage("Your subscription has been cancelled. You retain access until the end of your billing cycle.");
      setTimeout(() => setToastMessage(null), 6000);
    } catch (e: any) {
      setToastMessage(`Error: ${e.message || "Failed to cancel"}`);
      setTimeout(() => setToastMessage(null), 5000);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="py-16 space-y-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 p-4 rounded-2xl bg-indigo-950 border border-indigo-500/50 text-white text-xs shadow-2xl animate-in slide-in-from-top-4 flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <Badge variant="cyan">Transparent & Predictable INR Pricing</Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Choose Your AI Visibility Plan
        </h1>
        <p className="text-slate-300 text-sm max-w-2xl mx-auto leading-relaxed">
          From early-stage founders to global digital agencies. Get dedicated monthly AI credits, multi-engine AEO simulation, GEO citation analysis, and schema automation.
        </p>

        {/* Annual / Monthly Toggle */}
        <div className="flex items-center justify-center gap-3 pt-4">
          <span className={`text-xs font-semibold ${!annual ? "text-white" : "text-slate-400"}`}>
            Monthly Billing
          </span>
          <button
            onClick={() => setAnnual(!annual)}
            className="w-12 h-6 rounded-full bg-slate-800 border border-slate-700 p-0.5 transition-colors relative cursor-pointer"
            aria-label="Toggle annual billing discount"
          >
            <div
              className={`w-5 h-5 rounded-full bg-indigo-500 transition-transform ${
                annual ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
          <div className="flex items-center gap-1.5">
            <span className={`text-xs font-semibold ${annual ? "text-white" : "text-slate-400"}`}>
              Annual Billing
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Save 20%
            </span>
          </div>
        </div>

        {/* Logged in current plan status banner */}
        {user && (
          <div className="pt-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs text-slate-300">
              <span>Current Plan:</span>
              <span className="text-indigo-400 font-bold uppercase">{currentPlanConfig.name}</span>
              <span className="text-slate-500">•</span>
              <span className="text-emerald-400 font-semibold">{profile?.creditsRemaining ?? 10} Credits Remaining</span>
              {subscriptionStatus === "cancelled" && (
                <span className="text-amber-400 font-medium">(Cancels at renewal)</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Pricing Cards Grid (All 5 Plans) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-stretch">
          {SUBSCRIPTION_PLANS.map((p) => {
            const isCurrent = user && currentPlanId === p.id;
            const targetLevel = planTierOrder[p.id] ?? 0;
            const isUpgrade = targetLevel > currentLevel;
            const isDowngrade = targetLevel < currentLevel;
            const price = annual ? p.priceAnnualINR : p.priceMonthlyINR;

            return (
              <Card
                key={p.id}
                glow={p.popular}
                className={`flex flex-col justify-between relative transition-all ${
                  p.popular
                    ? "border-indigo-500/50 bg-indigo-950/20 shadow-xl shadow-indigo-500/10 ring-1 ring-indigo-500/40"
                    : isCurrent
                    ? "border-indigo-400/40 bg-white/[0.04]"
                    : "border-white/10 bg-[#141416]"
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
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-white">{p.name}</h3>
                      {isCurrent && <Badge variant="primary">Current</Badge>}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 min-h-[32px] leading-snug">{p.tagline}</p>
                  </div>

                  {/* AI Credits Pill */}
                  <div className="p-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-center">
                    <span className="text-xs font-extrabold flex items-center justify-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 fill-indigo-400/30 text-indigo-400" />
                      {p.creditsPerMonth.toLocaleString()} AI Credits / mo
                    </span>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline gap-1 pt-1">
                    <span className="text-2xl sm:text-3xl font-extrabold text-white">
                      {formatINR(price)}
                    </span>
                    <span className="text-xs text-slate-400">/ month</span>
                  </div>

                  {/* Action Buttons: Upgrade, Downgrade, Manage Subscription, Cancel Subscription */}
                  <div className="space-y-2 pt-1">
                    {!user ? (
                      <Button
                        id={`pricing-btn-${p.id}`}
                        variant={p.popular ? "glow" : p.id === "free" ? "secondary" : "primary"}
                        size="md"
                        className="w-full"
                        onClick={() => onNavigate("register")}
                        icon={<ArrowRight className="w-4 h-4" />}
                      >
                        {p.id === "free" ? "Get Started Free" : `Start with ${p.name}`}
                      </Button>
                    ) : isCurrent ? (
                      <div className="space-y-1.5">
                        <Button
                          id={`pricing-btn-manage-${p.id}`}
                          variant="secondary"
                          size="md"
                          className="w-full text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/10"
                          onClick={() => onNavigate("dashboard")}
                        >
                          Manage Subscription
                        </Button>
                        {currentPlanId !== "free" && subscriptionStatus === "active" && (
                          <button
                            onClick={() => setIsCancelModalOpen(true)}
                            className="w-full text-[11px] text-rose-400/80 hover:text-rose-300 py-1 transition-colors text-center"
                          >
                            Cancel Subscription
                          </button>
                        )}
                      </div>
                    ) : isUpgrade ? (
                      <Button
                        id={`pricing-btn-upgrade-${p.id}`}
                        variant={p.popular ? "glow" : "primary"}
                        size="md"
                        className="w-full"
                        onClick={() => handlePlanAction(p.id)}
                        icon={<ArrowRight className="w-4 h-4" />}
                      >
                        Upgrade
                      </Button>
                    ) : (
                      <Button
                        id={`pricing-btn-downgrade-${p.id}`}
                        variant="secondary"
                        size="md"
                        className="w-full text-slate-300"
                        onClick={() => handlePlanAction(p.id)}
                      >
                        Downgrade
                      </Button>
                    )}
                  </div>

                  {/* Included Features */}
                  <div className="pt-4 border-t border-white/5 space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Included Capabilities:
                    </p>
                    {p.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-tight text-[11px]">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Trust & Guarantees */}
      <div className="max-w-4xl mx-auto px-4 text-center">
        <div className="flex flex-wrap items-center justify-center gap-8 text-xs text-slate-400">
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" /> Secure Server-Side Razorpay Verification
          </span>
          <span>•</span>
          <span>14-Day Risk-Free Money-Back Guarantee</span>
          <span>•</span>
          <span>Switch or Cancel Anytime</span>
          <span>•</span>
          <span>Encrypted Webhook Synchronization</span>
        </div>
      </div>

      {/* Razorpay Checkout Modal */}
      <RazorpayCheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        initialPlanId={selectedPlanForCheckout}
        onSuccess={() => {
          setCheckoutModalOpen(false);
          setToastMessage(`Successfully subscribed to the ${selectedPlanForCheckout.toUpperCase()} plan!`);
          setTimeout(() => setToastMessage(null), 6000);
        }}
      />

      {/* Cancel Subscription Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#141416] border border-white/10 w-full max-w-md rounded-3xl p-6 space-y-5">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-lg font-bold text-white">Cancel Subscription</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Are you sure you want to cancel your <span className="text-white font-semibold">{currentPlanConfig.name}</span> subscription? You will still retain full access to your remaining <span className="text-indigo-400 font-bold">{profile?.creditsRemaining ?? 10} AI credits</span> until your billing period ends.
            </p>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-medium">Reason for cancellation (optional):</label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Let us know how we can improve..."
                className="w-full h-20 p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setIsCancelModalOpen(false)} disabled={cancelling}>
                Keep Subscription
              </Button>
              <Button
                variant="danger"
                onClick={handleCancelSubscription}
                disabled={cancelling}
                className="bg-rose-600 hover:bg-rose-500 text-white"
              >
                {cancelling ? "Cancelling..." : "Confirm Cancellation"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

