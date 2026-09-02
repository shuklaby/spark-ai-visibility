import React, { useState, useEffect } from "react";
import { UserProfile, Website, AuditResult, CreditTransaction, PaymentRecord } from "../../types";
import { adminService } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import { 
  X, 
  User, 
  Mail, 
  Globe, 
  CreditCard, 
  Zap, 
  ShieldAlert, 
  ShieldCheck, 
  Clock, 
  Calendar, 
  ExternalLink, 
  CheckCircle2, 
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  History,
  Layers,
  Plus,
  Minus,
  ArrowRight,
  AlertCircle
} from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { AdminAdjustCreditsModal } from "./AdminAdjustCreditsModal";

interface AdminUserDetailModalProps {
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onSuspendClick: (user: UserProfile) => void;
  onChangePlanClick: (user: UserProfile) => void;
  onAdjustCreditsClick: (user: UserProfile) => void;
  onUserUpdated: () => void;
}

export function AdminUserDetailModal({
  user,
  isOpen,
  onClose,
  onSuspendClick,
  onChangePlanClick,
  onAdjustCreditsClick,
  onUserUpdated
}: AdminUserDetailModalProps) {
  const { user: authUser } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "credits" | "websites" | "audits">("credits");
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(user);
  const [loading, setLoading] = useState(false);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [audits, setAudits] = useState<AuditResult[]>([]);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  // Credits inline form state
  const [showInlineCreditForm, setShowInlineCreditForm] = useState(false);
  const [creditFormType, setCreditFormType] = useState<'admin_added' | 'admin_removed'>('admin_added');
  const [creditAmount, setCreditAmount] = useState<number>(500);
  const [creditReason, setCreditReason] = useState<string>("Promotional Credits");
  const [customCreditReason, setCustomCreditReason] = useState<string>("");
  const [isCustomReason, setIsCustomReason] = useState<boolean>(false);
  const [creditSubmitting, setCreditSubmitting] = useState(false);
  const [creditError, setCreditError] = useState<string | null>(null);
  const [creditSuccess, setCreditSuccess] = useState<string | null>(null);

  // Standalone credit modal state
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [creditModalMode, setCreditModalMode] = useState<'admin_added' | 'admin_removed'>('admin_added');

  useEffect(() => {
    if (user && isOpen) {
      setCurrentUser(user);
      loadUserData(user.uid);
      setShowInlineCreditForm(false);
      setCreditError(null);
      setCreditSuccess(null);
    }
  }, [user, isOpen]);

  const loadUserData = async (uid: string) => {
    setLoading(true);
    try {
      const data = await adminService.getUserDetails(uid);
      setWebsites(data.websites);
      setAudits(data.audits);
      setTransactions(data.transactions);
      setPayments(data.payments);
      if (data.user) {
        setCurrentUser(data.user);
      }
    } catch (e) {
      console.error("Failed to load user details", e);
    } finally {
      setLoading(false);
    }
  };

  const handleInlineCreditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setCreditError(null);
    setCreditSuccess(null);

    const numAmt = Number(creditAmount);
    if (isNaN(numAmt) || numAmt <= 0) {
      setCreditError("Please enter a valid credit amount greater than 0.");
      return;
    }

    const currentBal = currentUser.creditsRemaining !== undefined ? currentUser.creditsRemaining : 10;
    if (creditFormType === 'admin_removed' && currentBal === 0) {
      setCreditError("Customer already has 0 credits. Cannot deduct further.");
      return;
    }

    const finalReason = isCustomReason 
      ? (customCreditReason.trim() || (creditFormType === 'admin_added' ? "Promotional Credits" : "Administrative adjustment"))
      : creditReason;

    setCreditSubmitting(true);
    try {
      const res = await adminService.adjustCustomerCredits({
        customerId: currentUser.uid,
        amount: numAmt,
        type: creditFormType,
        reason: finalReason,
        adminId: authUser?.email || authUser?.uid || "admin",
        customerEmail: currentUser.email,
      });

      setCurrentUser(prev => prev ? {
        ...prev,
        creditsRemaining: res.newBalance,
        creditsTotal: creditFormType === 'admin_added' ? (prev.creditsTotal || 10) + numAmt : prev.creditsTotal,
      } : null);

      setCreditSuccess(
        creditFormType === 'admin_added'
          ? `Added ${numAmt.toLocaleString()} credits! New balance: ${res.newBalance.toLocaleString()}`
          : `Removed ${numAmt.toLocaleString()} credits! New balance: ${res.newBalance.toLocaleString()}`
      );

      // Reload user data & notify parent
      await loadUserData(currentUser.uid);
      onUserUpdated();

      setTimeout(() => {
        setShowInlineCreditForm(false);
        setCreditSuccess(null);
      }, 1500);
    } catch (err: any) {
      console.error("Failed to adjust credits inline:", err);
      setCreditError(err.message || "Failed to adjust credits.");
    } finally {
      setCreditSubmitting(false);
    }
  };

  if (!isOpen || !currentUser) return null;

  const currentCredits = currentUser.creditsRemaining !== undefined ? currentUser.creditsRemaining : 10;
  const projectedBalance = creditFormType === 'admin_added'
    ? currentCredits + (Number(creditAmount) || 0)
    : Math.max(0, currentCredits - (Number(creditAmount) || 0));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#121214] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#161618]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-500/20">
              {currentUser.displayName ? currentUser.displayName.charAt(0).toUpperCase() : currentUser.email.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">{currentUser.displayName || "Customer"}</h3>
                {currentUser.isSuspended ? (
                  <Badge variant="danger">Suspended</Badge>
                ) : (
                  <Badge variant="success">Active</Badge>
                )}
                <span className="text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {currentUser.plan || "Free"} Plan
                </span>
                {currentUser.role === "admin" && (
                  <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                <Mail className="w-3 h-3 text-slate-500" />
                <span>{currentUser.email}</span>
                <span className="text-slate-600">•</span>
                <span className="font-mono text-[11px] text-slate-500">UID: {currentUser.uid}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Bar & Tabs */}
        <div className="px-6 py-3 bg-[#0A0A0B] border-b border-white/5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("credits")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === "credits" ? "bg-amber-500/20 border border-amber-500/40 text-amber-300" : "text-slate-400 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" /> AI Credits
            </button>
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "overview" ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Overview & Details
            </button>
            <button
              onClick={() => setActiveTab("websites")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "websites" ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Websites ({websites.length})
            </button>
            <button
              onClick={() => setActiveTab("audits")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "audits" ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Audits ({audits.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5 text-emerald-400" />}
              onClick={() => {
                setActiveTab("credits");
                setCreditFormType('admin_added');
                setCreditAmount(500);
                setCreditReason("Promotional Credits");
                setShowInlineCreditForm(true);
              }}
            >
              Add Credits
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<Minus className="w-3.5 h-3.5 text-rose-400" />}
              onClick={() => {
                setActiveTab("credits");
                setCreditFormType('admin_removed');
                setCreditAmount(250);
                setCreditReason("Administrative adjustment");
                setShowInlineCreditForm(true);
              }}
            >
              Remove Credits
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<CreditCard className="w-3.5 h-3.5 text-indigo-400" />}
              onClick={() => onChangePlanClick(currentUser)}
            >
              Change Plan
            </Button>
            <Button
              variant={currentUser.isSuspended ? "primary" : "danger"}
              size="sm"
              icon={currentUser.isSuspended ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
              onClick={() => onSuspendClick(currentUser)}
            >
              {currentUser.isSuspended ? "Unsuspend" : "Suspend"}
            </Button>
          </div>
        </div>

        {/* Suspended Alert Banner if user is suspended */}
        {currentUser.isSuspended && (
          <div className="px-6 py-3 bg-rose-500/10 border-b border-rose-500/20 flex items-center justify-between text-xs text-rose-300">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                <strong>Account Suspended:</strong> {currentUser.suspendedReason || "Administrative hold applied."}
              </span>
            </div>
            {currentUser.suspendedAt && (
              <span className="text-[11px] text-rose-400/80">
                Since {new Date(currentUser.suspendedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        )}

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB: AI CREDITS */}
          {activeTab === "credits" && (
            <div className="space-y-6">
              {/* Customer AI Credits Summary Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-white/[0.02] to-indigo-500/5 border border-amber-500/20 shadow-lg">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                      <Zap className="w-4 h-4" />
                      <span>Customer AI Credits Management</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Customer Name</span>
                        <span className="font-bold text-white text-sm">{currentUser.displayName || "Customer"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Customer Email</span>
                        <span className="font-mono text-slate-300 text-xs truncate block">{currentUser.email}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Current Credits</span>
                        <span className="font-mono font-black text-amber-400 text-xl">
                          {currentCredits.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Add & Remove Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<Plus className="w-4 h-4" />}
                      className="bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-white"
                      onClick={() => {
                        setCreditFormType('admin_added');
                        setCreditAmount(500);
                        setCreditReason("Promotional Credits");
                        setShowInlineCreditForm(true);
                      }}
                    >
                      Add Credits
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      icon={<Minus className="w-4 h-4" />}
                      onClick={() => {
                        setCreditFormType('admin_removed');
                        setCreditAmount(250);
                        setCreditReason("Administrative adjustment");
                        setShowInlineCreditForm(true);
                      }}
                    >
                      Remove Credits
                    </Button>
                  </div>
                </div>
              </div>

              {/* Inline Add / Remove Credits Form */}
              {showInlineCreditForm && (
                <div className="p-5 rounded-2xl bg-[#161618] border border-white/10 space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        creditFormType === 'admin_added' ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
                      }`}>
                        {creditFormType === 'admin_added' ? <Plus className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                      </div>
                      <h4 className="text-sm font-bold text-white">
                        {creditFormType === 'admin_added' ? "Add Credits to Customer" : "Remove Credits from Customer"}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowInlineCreditForm(false)}
                      className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {creditSuccess && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{creditSuccess}</span>
                    </div>
                  )}

                  {creditError && (
                    <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{creditError}</span>
                    </div>
                  )}

                  <form onSubmit={handleInlineCreditSubmit} className="space-y-4 text-xs">
                    {/* Live Calculation preview */}
                    <div className="p-3.5 bg-white/[0.02] border border-white/10 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase font-semibold">Existing Credits</span>
                        <span className="text-base font-bold text-white font-mono">{currentCredits.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full font-mono ${
                          creditFormType === 'admin_added' ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
                        }`}>
                          {creditFormType === 'admin_added' ? `+${(Number(creditAmount) || 0).toLocaleString()}` : `-${(Number(creditAmount) || 0).toLocaleString()}`}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-500" />
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 block text-[10px] uppercase font-semibold">New Balance</span>
                        <span className={`text-base font-bold font-mono ${
                          creditFormType === 'admin_added' ? "text-emerald-400" : "text-amber-400"
                        }`}>
                          {projectedBalance.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Credits Amount */}
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1.5">
                          Credits Amount <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="number"
                          value={creditAmount || ""}
                          onChange={(e) => {
                            const v = parseInt(e.target.value, 10);
                            setCreditAmount(isNaN(v) ? 0 : Math.max(1, v));
                          }}
                          min={1}
                          step={50}
                          placeholder="e.g. 500"
                          className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-2.5 text-white font-bold text-sm focus:outline-hidden focus:border-indigo-500 font-mono"
                        />
                        {/* Quick Presets */}
                        <div className="flex items-center gap-1 mt-2">
                          {[100, 250, 500, 1000].map(val => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setCreditAmount(val)}
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                                creditAmount === val ? "bg-indigo-500/30 text-indigo-200 border border-indigo-500/40" : "bg-white/5 hover:bg-white/10 text-slate-400"
                              }`}
                            >
                              +{val}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Reason */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-slate-300 font-semibold">
                            Reason <span className="text-rose-400">*</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setIsCustomReason(!isCustomReason)}
                            className="text-[10px] text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
                          >
                            {isCustomReason ? "Select Preset" : "Custom"}
                          </button>
                        </div>
                        {isCustomReason ? (
                          <input
                            type="text"
                            value={customCreditReason}
                            onChange={(e) => setCustomCreditReason(e.target.value)}
                            placeholder="e.g. Promotional Credits, Goodwill bonus"
                            className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-2.5 text-slate-200 text-xs focus:outline-hidden focus:border-indigo-500"
                          />
                        ) : (
                          <select
                            value={creditReason}
                            onChange={(e) => setCreditReason(e.target.value)}
                            className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-2.5 text-slate-200 text-xs focus:outline-hidden focus:border-indigo-500 cursor-pointer"
                          >
                            {creditFormType === 'admin_added' ? (
                              <>
                                <option value="Promotional Credits">Promotional Credits (Example)</option>
                                <option value="Customer support goodwill grant">Customer support goodwill grant</option>
                                <option value="Enterprise trial extension">Enterprise trial extension</option>
                                <option value="Campaign promotional reward">Campaign promotional reward</option>
                              </>
                            ) : (
                              <>
                                <option value="Administrative adjustment">Administrative adjustment</option>
                                <option value="Plan downgrade excess balance correction">Plan downgrade excess balance correction</option>
                                <option value="Erroneous grant reversal">Erroneous grant reversal</option>
                              </>
                            )}
                          </select>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
                      <Button variant="secondary" size="sm" type="button" onClick={() => setShowInlineCreditForm(false)}>
                        Cancel
                      </Button>
                      <Button
                        variant={creditFormType === 'admin_added' ? "primary" : "danger"}
                        size="sm"
                        type="submit"
                        loading={creditSubmitting}
                        icon={creditFormType === 'admin_added' ? <Plus className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                      >
                        {creditFormType === 'admin_added'
                          ? `Confirm Add ${creditAmount} Credits`
                          : `Confirm Remove ${creditAmount} Credits`}
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Credit Transactions History Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-slate-400" />
                    Credit Transaction History ({transactions.length})
                  </h4>
                  <span className="text-[11px] text-slate-500">Live ledger of user & admin actions</span>
                </div>

                {transactions.length === 0 ? (
                  <div className="p-8 text-center bg-white/[0.02] border border-white/10 rounded-xl text-slate-400 text-xs">
                    No credit transactions recorded for this customer yet.
                  </div>
                ) : (
                  <div className="border border-white/10 rounded-xl overflow-hidden shadow-lg">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#161618] text-slate-400 border-b border-white/10 font-semibold">
                        <tr>
                          <th className="p-3">Type & Operation</th>
                          <th className="p-3">Reason / Details</th>
                          <th className="p-3">Admin / Origin</th>
                          <th className="p-3 text-right">Amount</th>
                          <th className="p-3 text-right">Balance</th>
                          <th className="p-3 text-right">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-slate-300">
                        {transactions.map(tx => {
                          const isGrant = tx.type === 'admin_added' || tx.creditsUsed < 0 || tx.operation?.includes("Grant");
                          const isDeduct = tx.type === 'admin_removed' || tx.operation?.includes("Deduction");
                          const displayAmount = tx.amount 
                            ? (isGrant ? `+${tx.amount}` : `-${tx.amount}`)
                            : (tx.creditsUsed < 0 ? `+${Math.abs(tx.creditsUsed)}` : `-${tx.creditsUsed}`);

                          return (
                            <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                              <td className="p-3">
                                <div className="flex items-center gap-2">
                                  <span className={`w-2 h-2 rounded-full ${isGrant ? "bg-emerald-400" : isDeduct ? "bg-rose-400" : "bg-amber-400"}`} />
                                  <span className="font-semibold text-white">
                                    {tx.type === 'admin_added' ? "Admin Added" : tx.type === 'admin_removed' ? "Admin Removed" : tx.operation}
                                  </span>
                                </div>
                              </td>
                              <td className="p-3 text-slate-400 max-w-xs truncate">
                                {tx.reason || tx.details || tx.websiteDomain || "Standard operation"}
                              </td>
                              <td className="p-3 text-slate-500 font-mono text-[11px]">
                                {tx.adminId || "System"}
                              </td>
                              <td className={`p-3 text-right font-mono font-bold ${
                                isGrant ? "text-emerald-400" : "text-rose-400"
                              }`}>
                                {displayAmount}
                              </td>
                              <td className="p-3 text-right font-mono text-slate-300">
                                {tx.remainingCredits?.toLocaleString() ?? "-"}
                              </td>
                              <td className="p-3 text-right text-slate-500 text-[11px]">
                                {tx.createdAt ? new Date(tx.createdAt).toLocaleString() : new Date(tx.timestamp).toLocaleString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>AI Credits Balance</span>
                    <Zap className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-white">
                    {currentCredits.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    of {(currentUser.creditsTotal ?? 10).toLocaleString()} monthly limit ({currentUser.creditsUsed || 0} used)
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>Projects & Sites</span>
                    <Globe className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-white">
                    {websites.length}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Registered web properties
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>Audit Runs</span>
                    <History className="w-4 h-4 text-teal-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-white">
                    {audits.length}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Total AEO & GEO scans
                  </div>
                </div>
              </div>

              {/* Profile Details Grid */}
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-400" />
                  Customer Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 block mb-0.5">Full Name:</span>
                    <span className="font-semibold text-white">{currentUser.displayName || "Not specified"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5">Email Address:</span>
                    <span className="font-mono text-slate-300">{currentUser.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5">Company / Organization:</span>
                    <span>{currentUser.company || "Not provided"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5">Account Role:</span>
                    <span className="capitalize">{currentUser.role || "Standard Customer"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5">Member Since:</span>
                    <span>{currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' }) : "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5">Last Known Activity:</span>
                    <span>{currentUser.lastLoginAt ? new Date(currentUser.lastLoginAt).toLocaleString() : "Recently active"}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: WEBSITES */}
          {activeTab === "websites" && (
            <div className="space-y-3">
              {websites.length === 0 ? (
                <div className="p-8 text-center bg-white/[0.02] border border-white/10 rounded-xl text-slate-400 text-xs">
                  No websites or properties registered by this customer yet.
                </div>
              ) : (
                websites.map(site => (
                  <div key={site.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <Globe className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-white text-xs">{site.name || site.domain}</div>
                        <div className="text-[11px] text-slate-400">{site.url}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <div className="text-right">
                        <span className="text-slate-500 block text-[10px]">Industry</span>
                        <span className="text-slate-300">{site.industry || "General"}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 block text-[10px]">Status</span>
                        <Badge variant="success">Active</Badge>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: AUDITS */}
          {activeTab === "audits" && (
            <div className="space-y-3">
              {audits.length === 0 ? (
                <div className="p-8 text-center bg-white/[0.02] border border-white/10 rounded-xl text-slate-400 text-xs">
                  No audit history found for this customer.
                </div>
              ) : (
                audits.map(audit => (
                  <div key={audit.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white text-xs">{audit.domain || audit.url}</div>
                      <div className="text-[11px] text-slate-500">{new Date(audit.createdAt).toLocaleString()}</div>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <div className="text-center">
                        <span className="text-slate-500 block text-[10px]">AEO</span>
                        <span className="font-bold text-indigo-400">{audit.aeoScore}/100</span>
                      </div>
                      <div className="text-center">
                        <span className="text-slate-500 block text-[10px]">GEO</span>
                        <span className="font-bold text-teal-400">{audit.geoScore}/100</span>
                      </div>
                      <div className="text-center">
                        <span className="text-slate-500 block text-[10px]">Overall</span>
                        <span className="font-extrabold text-white text-sm">{audit.overallScore}/100</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#161618] border-t border-white/10 flex justify-end">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>

      {/* Standalone Adjust Credits Modal if triggered */}
      {isCreditModalOpen && (
        <AdminAdjustCreditsModal
          user={currentUser}
          isOpen={isCreditModalOpen}
          initialMode={creditModalMode}
          onClose={() => setIsCreditModalOpen(false)}
          onSuccess={async () => {
            await loadUserData(currentUser.uid);
            onUserUpdated();
          }}
        />
      )}
    </div>
  );
}
