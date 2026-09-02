import React, { useState, useEffect } from "react";
import { DashboardPage, SubscriptionPlanType, SubscriptionStatus, CreditTransaction, PaymentRecord } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useWebsites } from "../../context/WebsiteContext";
import { SUBSCRIPTION_PLANS, getPlanConfig, formatINR, OPERATION_CREDIT_COSTS } from "../../config/plans";
import { dbService } from "../../lib/firebase";
import {
  CreditCard,
  Zap,
  Check,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Download,
  RotateCcw,
  Layers,
  XCircle,
  FileText,
  HelpCircle,
  Filter,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { CreditUsageWidget } from "../../components/billing/CreditUsageWidget";
import { RazorpayCheckoutModal } from "../../components/modals/RazorpayCheckoutModal";

export function BillingPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { user, profile, creditsRemaining, creditsTotal, creditsUsed, subscriptionStatus, updateSubscription } = useAuth();
  const { websites, audits } = useWebsites();

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedUpgradePlan, setSelectedUpgradePlan] = useState<SubscriptionPlanType>("growth");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<PaymentRecord | null>(null);

  // Cancellation state
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Webhook Simulator state
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulatedStatus, setSimulatedStatus] = useState<SubscriptionStatus>("active");

  const currentPlan = ((profile?.plan || "free").toLowerCase()) as SubscriptionPlanType;
  const currentPlanConfig = getPlanConfig(currentPlan);

  const planTierIndex: Record<string, number> = {
    free: 0,
    starter: 1,
    growth: 2,
    pro: 3,
    agency: 4,
  };

  // Load real-time credit transactions and payments
  useEffect(() => {
    if (!user) return;
    setLoadingHistory(true);

    const unsubTxs = dbService.subscribeCreditTransactions(user.uid, (list) => {
      setTransactions(list);
      setLoadingHistory(false);
    });

    const unsubPays = dbService.subscribePayments(user.uid, (list) => {
      setPayments(list);
    });

    return () => {
      unsubTxs();
      unsubPays();
    };
  }, [user]);

  const handleOpenCheckout = (planId: SubscriptionPlanType) => {
    setSelectedUpgradePlan(planId);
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

      await updateSubscription(profile?.plan || "free", "cancelled");
      setIsCancelModalOpen(false);
      setFeedbackMsg({
        type: "success",
        text: "Your subscription has been cancelled. You retain full access until the end of your billing period.",
      });
      setTimeout(() => setFeedbackMsg(null), 6000);
    } catch (e: any) {
      setFeedbackMsg({
        type: "error",
        text: e.message || "Failed to cancel subscription",
      });
    } finally {
      setCancelling(false);
    }
  };

  const handleSimulateWebhook = async (status: SubscriptionStatus) => {
    if (!user) return;
    setIsSimulating(true);
    try {
      const res = await fetch("/api/billing/simulate-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          plan: profile?.plan || "growth",
          status,
        }),
      });
      const data = await res.json();
      if (data.success) {
        await updateSubscription(profile?.plan || "growth", status);
        setFeedbackMsg({
          type: "success",
          text: `Simulated webhook event: Subscription marked as '${status.toUpperCase()}'.`,
        });
        setTimeout(() => setFeedbackMsg(null), 5000);
      }
    } catch (e: any) {
      setFeedbackMsg({ type: "error", text: "Simulation failed" });
    } finally {
      setIsSimulating(false);
    }
  };

  const getStatusBadge = (status: SubscriptionStatus) => {
    switch (status) {
      case "active":
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Active</span>;
      case "cancelled":
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Cancelled</span>;
      case "expired":
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-500/10 text-slate-400 border border-slate-500/20 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Expired</span>;
      case "payment_failed":
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center gap-1.5"><XCircle className="w-3.5 h-3.5" /> Payment Failed</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">Active</span>;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Subscription & AI Credits
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your AI Visibility plan, monitor credit balance in real-time, and download invoices.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleOpenCheckout("pro")}
            className="flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Upgrade Tier</span>
          </Button>
        </div>
      </div>

      {feedbackMsg && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
            feedbackMsg.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/20 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMsg.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
          <button
            onClick={() => setFeedbackMsg(null)}
            className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-1"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Overview Grid: Active Plan & AI Credit Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Subscription Details */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-[#161618] border border-white/10 relative overflow-hidden flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Current Subscription</h3>
                  <p className="text-xs text-slate-400">Billed monthly with Razorpay</p>
                </div>
              </div>
              {getStatusBadge(subscriptionStatus)}
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="text-2xl font-bold text-white tracking-tight">
                    {currentPlanConfig.name} Plan
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {currentPlanConfig.tagline}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-white">
                    {formatINR(currentPlanConfig.priceMonthlyINR)}
                  </div>
                  <div className="text-[11px] text-slate-400">/ month</div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Renewal Date</span>
                  <span className="text-slate-200 font-semibold flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    {profile?.renewalDate ? new Date(profile.renewalDate).toLocaleDateString() : "Next Month"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Website Slots</span>
                  <span className="text-slate-200 font-semibold mt-0.5 block">
                    {websites.length} / {currentPlanConfig.maxWebsites} Connected
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleOpenCheckout(currentPlanConfig.id === "pro" ? "agency" : "growth")}
              className="flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Change / Upgrade Plan</span>
            </Button>

            {subscriptionStatus === "active" && profile?.plan !== "free" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsCancelModalOpen(true)}
                className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
              >
                Cancel Subscription
              </Button>
            )}
          </div>
        </div>

        {/* AI Credit Usage Widget */}
        <div className="lg:col-span-6">
          <CreditUsageWidget
            onUpgradeClick={() => handleOpenCheckout("pro")}
            className="h-full"
          />
        </div>
      </div>

      {/* Available Plans Comparison Matrix */}
      <Card className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardHeader
            title="Spark AI Visibility Plans"
            subtitle="Scale your AI search visibility with dedicated monthly credits, deep crawler bandwidth, and multi-tenant tooling"
          />

          {/* Billing Cycle Toggle */}
          <div className="p-1 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center gap-1 self-start sm:self-auto">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                billingCycle === "monthly"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle("annual")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                billingCycle === "annual"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <span>Annual</span>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.2 rounded-full">
                -20%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = (profile?.plan || "free").toLowerCase() === plan.id;
            const price = billingCycle === "annual" ? plan.priceAnnualINR : plan.priceMonthlyINR;

            return (
              <div
                key={plan.id}
                className={`p-5 rounded-3xl border flex flex-col justify-between space-y-4 relative transition-all ${
                  plan.popular
                    ? "bg-indigo-950/20 border-indigo-500 shadow-xl shadow-indigo-500/10 ring-1 ring-indigo-500/50"
                    : isCurrent
                    ? "bg-white/[0.04] border-indigo-400/40"
                    : "bg-[#141416] border-white/10 hover:border-white/20"
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider shadow-md">
                    Most Popular
                  </span>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-base font-bold text-white">{plan.name}</h4>
                    {isCurrent && <Badge variant="primary">Current</Badge>}
                  </div>

                  <div className="p-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-center">
                    <span className="text-xs font-extrabold flex items-center justify-center gap-1">
                      <Zap className="w-3.5 h-3.5 fill-indigo-400/30" />
                      {plan.creditsPerMonth.toLocaleString()} AI Credits
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-extrabold text-white">
                      {formatINR(price)}
                    </span>
                    <span className="text-[11px] text-slate-400">/ mo</span>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-snug">
                    {plan.tagline}
                  </p>

                  <div className="pt-3 border-t border-white/5 space-y-2">
                    {plan.features.slice(0, 5).map((f, i) => (
                      <div key={i} className="flex items-start gap-2 text-[11px] text-slate-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-tight">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 space-y-1.5">
                  {isCurrent ? (
                    <>
                      <Button
                        id={`plan-btn-${plan.id}`}
                        variant="secondary"
                        size="sm"
                        className="w-full text-indigo-300 border-indigo-500/30"
                        onClick={() => {
                          const matrix = document.getElementById("billing-plans-matrix");
                          if (matrix) matrix.scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        Manage Subscription
                      </Button>
                      {currentPlan !== "free" && subscriptionStatus === "active" && (
                        <button
                          onClick={() => setIsCancelModalOpen(true)}
                          className="w-full text-[11px] text-rose-400/80 hover:text-rose-300 py-0.5 text-center transition-colors"
                        >
                          Cancel Subscription
                        </button>
                      )}
                    </>
                  ) : planTierIndex[plan.id] > planTierIndex[currentPlan] ? (
                    <Button
                      id={`plan-btn-upgrade-${plan.id}`}
                      variant={plan.popular ? "glow" : "primary"}
                      size="sm"
                      className="w-full"
                      onClick={() => handleOpenCheckout(plan.id)}
                    >
                      Upgrade
                    </Button>
                  ) : (
                    <Button
                      id={`plan-btn-downgrade-${plan.id}`}
                      variant="secondary"
                      size="sm"
                      className="w-full text-slate-300 hover:text-white"
                      onClick={() => handleOpenCheckout(plan.id)}
                    >
                      Downgrade
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Credit Usage History Table */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">AI Credit Transaction History</h3>
            <p className="text-xs text-slate-400">Detailed audit log of AI operations and credit debits</p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5" />
            <span>Showing {transactions.length} operations</span>
          </div>
        </div>

        {loadingHistory ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading credit transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/5 text-center space-y-2">
            <Zap className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400">No credit transactions recorded yet.</p>
            <p className="text-[11px] text-slate-500">Run an AI audit or generate content to see live usage logs.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-semibold">
                  <th className="py-3 px-4">Operation</th>
                  <th className="py-3 px-4">Project / Website</th>
                  <th className="py-3 px-4">Credits Used</th>
                  <th className="py-3 px-4">Remaining Balance</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4 font-semibold text-white flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-indigo-400" />
                      <span>{tx.operation}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {tx.websiteDomain || tx.websiteId || "Account Level"}
                    </td>
                    <td className="py-3 px-4 font-bold text-amber-400">
                      {tx.creditsUsed > 0 ? `-${tx.creditsUsed} cr` : "0 cr"}
                    </td>
                    <td className="py-3 px-4 text-emerald-400 font-semibold">
                      {tx.remainingCredits.toLocaleString()} cr
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-[11px]">
                      {new Date(tx.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Payment & Invoice History Table */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Payment & Invoice History</h3>
            <p className="text-xs text-slate-400">Past subscription charges verified by Razorpay</p>
          </div>
        </div>

        {payments.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/5 text-center space-y-2">
            <FileText className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400">No payment invoices generated yet.</p>
            <p className="text-[11px] text-slate-500">Invoices will automatically populate upon subscription upgrades.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-semibold">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Plan</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-white">{p.invoiceNumber}</td>
                    <td className="py-3 px-4 text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-4 font-semibold text-slate-200 uppercase">{p.plan}</td>
                    <td className="py-3 px-4 font-bold text-white">{formatINR(p.amount)}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Paid
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedInvoice(p)}
                        className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 ml-auto"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Developer Webhook Simulator (for test verification) */}
      <div className="p-5 rounded-3xl bg-white/[0.02] border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <RotateCcw className="w-4 h-4 text-indigo-400" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Razorpay Webhook & Subscription Simulator
            </h4>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">Dev Test Interface</span>
        </div>
        <p className="text-xs text-slate-400">
          Simulate incoming Razorpay webhook lifecycle events to verify real-time UI state reactions.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {(["active", "cancelled", "expired", "payment_failed"] as SubscriptionStatus[]).map((st) => (
            <Button
              key={st}
              variant={subscriptionStatus === st ? "primary" : "secondary"}
              size="sm"
              disabled={isSimulating}
              onClick={() => handleSimulateWebhook(st)}
              className="text-xs capitalize"
            >
              Simulate {st.replace("_", " ")}
            </Button>
          ))}
        </div>
      </div>

      {/* Razorpay Checkout Modal */}
      <RazorpayCheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        initialPlanId={selectedUpgradePlan}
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
              Are you sure you want to cancel your <span className="text-white font-semibold">{currentPlanConfig.name}</span> subscription? You will still retain full access to your remaining <span className="text-indigo-400 font-bold">{creditsRemaining} AI credits</span> until your billing period ends.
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

      {/* Invoice Viewer Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#141416] border border-white/10 w-full max-w-lg rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">Invoice Receipt</h3>
                <p className="text-xs font-mono text-indigo-400">{selectedInvoice.invoiceNumber}</p>
              </div>
              <Badge variant="primary">PAID</Badge>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Date:</span>
                <span className="text-white">{new Date(selectedInvoice.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Plan Billed:</span>
                <span className="text-white font-semibold uppercase">{selectedInvoice.plan} ({selectedInvoice.billingCycle})</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Razorpay Order ID:</span>
                <span className="font-mono text-slate-300">{selectedInvoice.orderId}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Razorpay Payment ID:</span>
                <span className="font-mono text-slate-300">{selectedInvoice.paymentId}</span>
              </div>
              <div className="pt-3 border-t border-white/10 flex justify-between text-sm font-bold text-white">
                <span>Total Amount:</span>
                <span className="text-emerald-400">{formatINR(selectedInvoice.amount)}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setSelectedInvoice(null)}>
                Close
              </Button>
              <Button variant="primary" onClick={() => window.print()} className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                <span>Print Invoice</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
