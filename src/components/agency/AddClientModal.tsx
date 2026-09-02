import React, { useState } from "react";
import { AgencyClient } from "../../types";
import { useAgency } from "../../context/AgencyContext";
import { X, Building2, Globe, Mail, Phone, Tag, Zap, Users, Loader2 } from "lucide-react";
import { Button } from "../ui/Button";

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientToEdit?: AgencyClient | null;
}

export function AddClientModal({ isOpen, onClose, clientToEdit }: AddClientModalProps) {
  const { addClient, updateClient, members } = useAgency();

  const [companyName, setCompanyName] = useState(clientToEdit?.companyName || "");
  const [contactName, setContactName] = useState(clientToEdit?.name || "");
  const [email, setEmail] = useState(clientToEdit?.email || "");
  const [phone, setPhone] = useState(clientToEdit?.phone || "");
  const [website, setWebsite] = useState(clientToEdit?.website || "");
  const [industry, setIndustry] = useState(clientToEdit?.industry || "Technology & Software");
  const [monthlyCreditLimit, setMonthlyCreditLimit] = useState(clientToEdit?.monthlyCreditLimit || 500);
  const [assignedMembers, setAssignedMembers] = useState<string[]>(clientToEdit?.assignedMemberIds || []);
  const [notes, setNotes] = useState(clientToEdit?.notes || "");
  const [logoUrl, setLogoUrl] = useState(clientToEdit?.logoUrl || "");
  const [status, setStatus] = useState<'active' | 'pending' | 'archived'>(clientToEdit?.status || "active");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Sync if editing
  React.useEffect(() => {
    if (clientToEdit) {
      setCompanyName(clientToEdit.companyName);
      setContactName(clientToEdit.name);
      setEmail(clientToEdit.email);
      setPhone(clientToEdit.phone || "");
      setWebsite(clientToEdit.website || "");
      setIndustry(clientToEdit.industry || "Technology & Software");
      setMonthlyCreditLimit(clientToEdit.monthlyCreditLimit || 500);
      setAssignedMembers(clientToEdit.assignedMemberIds || []);
      setNotes(clientToEdit.notes || "");
      setLogoUrl(clientToEdit.logoUrl || "");
      setStatus(clientToEdit.status || "active");
    } else {
      setCompanyName("");
      setContactName("");
      setEmail("");
      setPhone("");
      setWebsite("");
      setIndustry("Technology & Software");
      setMonthlyCreditLimit(500);
      setAssignedMembers([]);
      setNotes("");
      setLogoUrl("");
      setStatus("active");
    }
    setError("");
  }, [clientToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim() || !email.trim()) {
      setError("Please fill in Client Name, Company Name, and Primary Email.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (clientToEdit) {
        await updateClient(clientToEdit.id, {
          companyName: companyName.trim(),
          name: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          website: website.trim(),
          industry,
          monthlyCreditLimit: Number(monthlyCreditLimit),
          assignedMemberIds: assignedMembers,
          notes: notes.trim(),
          logoUrl: logoUrl.trim(),
          status,
        });
      } else {
        await addClient({
          companyName: companyName.trim(),
          name: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          website: website.trim(),
          industry,
          monthlyCreditLimit: Number(monthlyCreditLimit),
          assignedMemberIds: assignedMembers,
          notes: notes.trim(),
          logoUrl: logoUrl.trim() || `https://images.unsplash.com/photo-1557804506-669a67965ba0?w=120&auto=format&fit=crop&q=80`,
          status,
          creditsUsedThisMonth: 0,
        });
      }
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save client account");
    } finally {
      setLoading(false);
    }
  };

  const toggleMember = (memberId: string) => {
    setAssignedMembers((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#121215] border border-white/10 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {clientToEdit ? "Edit Client Account" : "Add New Client"}
              </h2>
              <p className="text-xs text-slate-400">
                Configure client profile, website property, team assignees, and AI credit quotas
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl">
              {error}
            </div>
          )}

          {/* Row 1: Company & Contact */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Client / Company Name <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="client-company-input"
                  type="text"
                  placeholder="e.g. Apex Dental Clinic"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Primary Contact Person <span className="text-rose-400">*</span>
              </label>
              <input
                id="client-contact-input"
                type="text"
                placeholder="e.g. Dr. Alistair Finch"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* Row 2: Email & Phone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Contact Email <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="client-email-input"
                  type="email"
                  placeholder="client@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="client-phone-input"
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Row 3: Website URL & Industry */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Client Website Domain / URL
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="client-website-input"
                  type="text"
                  placeholder="https://clientdomain.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Industry / Niche
              </label>
              <select
                id="client-industry-select"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
              >
                <option value="Healthcare & Dental">Healthcare & Dental</option>
                <option value="Legal & Professional Services">Legal & Professional Services</option>
                <option value="B2B SaaS / Enterprise Cloud">B2B SaaS / Enterprise Cloud</option>
                <option value="E-Commerce & Retail">E-Commerce & Retail</option>
                <option value="Real Estate & Property">Real Estate & Property</option>
                <option value="Finance & Insurance">Finance & Insurance</option>
                <option value="Local Home Services & Trades">Local Home Services & Trades</option>
                <option value="Hospitality & Restaurants">Hospitality & Restaurants</option>
                <option value="Education & EdTech">Education & EdTech</option>
                <option value="Other / General">Other / General</option>
              </select>
            </div>
          </div>

          {/* Row 4: AI Monthly Credit Allocation & Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Monthly AI Credit Quota
              </label>
              <div className="relative">
                <Zap className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="client-credits-input"
                  type="number"
                  min="0"
                  max="10000"
                  step="50"
                  value={monthlyCreditLimit}
                  onChange={(e) => setMonthlyCreditLimit(Number(e.target.value))}
                  className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Max AI credits dedicated for this client's audits, queries, & content
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Account Status
              </label>
              <select
                id="client-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
              >
                <option value="active">Active Client</option>
                <option value="pending">Onboarding / Pending</option>
                <option value="archived">Archived / Paused</option>
              </select>
            </div>
          </div>

          {/* Row 5: Team Member Assignment */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Assign Team Members
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {members.map((member) => {
                const isSelected = assignedMembers.includes(member.id);
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleMember(member.id)}
                    className={`flex items-center gap-2 p-2 rounded-xl text-left border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-indigo-500/10 border-indigo-500/40 text-white"
                        : "bg-[#161618] border-white/5 text-slate-400 hover:border-white/20"
                    }`}
                  >
                    <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-300 shrink-0">
                      {member.name.charAt(0)}
                    </div>
                    <div className="truncate">
                      <p className="text-[11px] font-semibold text-white truncate">{member.name}</p>
                      <p className="text-[9px] text-slate-500 truncate">{member.role}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 6: Logo URL & Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Client Logo URL (Optional)
              </label>
              <input
                id="client-logo-input"
                type="url"
                placeholder="https://clientdomain.com/logo.png"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Internal Agency Notes
              </label>
              <input
                id="client-notes-input"
                type="text"
                placeholder="Strategy notes, deliverables, VIP tier..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Footer Controls */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
            <Button
              id="cancel-client-btn"
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              id="save-client-submit-btn"
              type="submit"
              variant="primary"
              size="sm"
              disabled={loading}
              icon={loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : undefined}
            >
              {loading ? "Saving Client..." : clientToEdit ? "Save Changes" : "Create Client Account"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
