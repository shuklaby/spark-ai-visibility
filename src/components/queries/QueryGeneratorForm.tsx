import React, { useState, useEffect } from "react";
import { AiQueryGenerationInput, QueryCategory, Website } from "../../types";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { 
  Sparkles, 
  HelpCircle, 
  ShoppingBag, 
  MapPin, 
  GitCompare, 
  CreditCard,
  Plus, 
  X, 
  Wand2, 
  Layers,
  Building,
  Target,
  RefreshCw
} from "lucide-react";

interface QueryGeneratorFormProps {
  activeWebsite: Website | null;
  onGenerate: (input: AiQueryGenerationInput) => Promise<void>;
  isLoading: boolean;
}

export function QueryGeneratorForm({
  activeWebsite,
  onGenerate,
  isLoading,
}: QueryGeneratorFormProps) {
  const [business, setBusiness] = useState("");
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [services, setServices] = useState<string[]>([]);
  const [serviceInput, setServiceInput] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<QueryCategory[]>([
    "informational",
    "commercial",
    "local",
    "comparison",
    "transactional",
  ]);
  const [queryCountPerCategory, setQueryCountPerCategory] = useState<number>(3);
  const [additionalContext, setAdditionalContext] = useState("");

  // Sync with active website if available
  useEffect(() => {
    if (activeWebsite) {
      setBusiness(activeWebsite.name || activeWebsite.domain || "");
      setIndustry(activeWebsite.industry || "Digital Technology & Services");
      if (activeWebsite.targetRegions && activeWebsite.targetRegions.length > 0) {
        setLocation(activeWebsite.targetRegions.join(", "));
      } else {
        setLocation("National / United States");
      }
      if (activeWebsite.targetKeywords && activeWebsite.targetKeywords.length > 0) {
        setServices(activeWebsite.targetKeywords.slice(0, 5));
      } else {
        setServices(["Core Solutions", "Consulting & Implementation"]);
      }
      setTargetAudience("Business Decision Makers, Consumers seeking high quality solutions");
    } else {
      setBusiness("Apex Dental Care");
      setIndustry("Healthcare / Cosmetic Dentistry");
      setLocation("Austin, TX");
      setServices(["Dental Implants", "Invisalign", "Emergency Teeth Whitening", "Veneers"]);
      setTargetAudience("Adults 25-60 looking for premium dental aesthetics");
    }
  }, [activeWebsite]);

  const categories: { id: QueryCategory; label: string; icon: React.ReactNode; example: string; color: string }[] = [
    {
      id: "informational",
      label: "Informational",
      icon: <HelpCircle className="w-3.5 h-3.5" />,
      example: '"How much does [service] cost?" or "How to choose [service]?"',
      color: "text-blue-400",
    },
    {
      id: "commercial",
      label: "Commercial",
      icon: <ShoppingBag className="w-3.5 h-3.5" />,
      example: '"Best [product] for [audience]" or "Top rated [service] companies"',
      color: "text-purple-400",
    },
    {
      id: "local",
      label: "Local",
      icon: <MapPin className="w-3.5 h-3.5" />,
      example: '"Best [service] company in [city]" or "[service] near me"',
      color: "text-emerald-400",
    },
    {
      id: "comparison",
      label: "Comparison",
      icon: <GitCompare className="w-3.5 h-3.5" />,
      example: '"[Service A] vs [Service B]" or "DIY vs hiring a [service]"',
      color: "text-amber-400",
    },
    {
      id: "transactional",
      label: "Transactional",
      icon: <CreditCard className="w-3.5 h-3.5" />,
      example: '"Hire certified [service]" or "Get instant quote for [service]"',
      color: "text-rose-400",
    },
  ];

  const handleAddService = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (serviceInput.trim() && !services.includes(serviceInput.trim())) {
      setServices([...services, serviceInput.trim()]);
      setServiceInput("");
    }
  };

  const handleRemoveService = (serviceToRemove: string) => {
    setServices(services.filter((s) => s !== serviceToRemove));
  };

  const toggleCategory = (cat: QueryCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat)
        ? prev.length > 1
          ? prev.filter((c) => c !== cat)
          : prev // keep at least 1
        : [...prev, cat]
    );
  };

  const applyPreset = (preset: {
    business: string;
    industry: string;
    location: string;
    services: string[];
    targetAudience: string;
  }) => {
    setBusiness(preset.business);
    setIndustry(preset.industry);
    setLocation(preset.location);
    setServices(preset.services);
    setTargetAudience(preset.targetAudience);
  };

  const presets = [
    {
      name: "Local Home Services",
      business: "Guardian Roofing & Solar",
      industry: "Roofing & Renewable Energy",
      location: "Denver, Colorado",
      services: ["Emergency Roof Leak Repair", "Residential Solar Installation", "Hail Damage Inspection", "Metal Roofing"],
      targetAudience: "Homeowners in Denver metro area needing durable roofing or green energy",
    },
    {
      name: "B2B SaaS / AI Platform",
      business: "HyperMetrics Cloud",
      industry: "B2B Enterprise Software / FinTech",
      location: "United States & Global",
      services: ["Cloud Cost Optimization", "Kubernetes Monitoring", "Automated FinOps Analytics"],
      targetAudience: "VP of Engineering, DevOps leads, and CFOs managing high cloud spend",
    },
    {
      name: "Legal / Personal Injury",
      business: "Vanguard Law Group",
      industry: "Legal Services / Personal Injury",
      location: "Chicago, IL",
      services: ["Auto Accident Lawyer", "Workers Compensation", "Medical Malpractice Claims"],
      targetAudience: "Individuals injured in accidents looking for contingency-fee legal representation",
    },
    {
      name: "Healthcare & Aesthetics",
      business: "Radiant Skin & MedSpa",
      industry: "Medical Aesthetics / Dermatology",
      location: "Miami, FL",
      services: ["Laser Skin Resurfacing", "Botox & Dermal Fillers", "HydraFacial", "Microneedling"],
      targetAudience: "Men and women aged 25-65 seeking advanced non-surgical skincare",
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business.trim() || !industry.trim()) return;

    await onGenerate({
      business: business.trim(),
      industry: industry.trim(),
      location: location.trim() || "Global",
      services: services.length > 0 ? services : [industry],
      targetAudience: targetAudience.trim() || "Prospective Customers",
      categories: selectedCategories,
      queryCountPerCategory,
      additionalContext: additionalContext.trim() || undefined,
      websiteId: activeWebsite?.id || "default",
    });
  };

  return (
    <Card className="border-indigo-500/20 bg-slate-900/70 p-5 space-y-5 shadow-xl">
      {/* Preset Quick Fill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Wand2 className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-slate-200">1-Click Industry Presets:</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((p, idx) => (
            <button
              key={idx}
              type="button"
              id={`preset-btn-${idx}`}
              onClick={() => applyPreset(p)}
              className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/5 hover:bg-indigo-600/20 hover:border-indigo-500/30 border border-white/10 text-slate-300 hover:text-white transition-all"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Core Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {/* Business Name */}
          <div>
            <Input
              id="query-input-business"
              label="Business / Brand Name *"
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
              placeholder="e.g. Apex Dental Care"
              icon={<Building className="w-3.5 h-3.5 text-slate-500" />}
              required
            />
          </div>

          {/* Industry */}
          <div>
            <Input
              id="query-input-industry"
              label="Industry / Niche *"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. Cosmetic Dentistry & Orthodontics"
              icon={<Layers className="w-3.5 h-3.5 text-slate-500" />}
              required
            />
          </div>

          {/* Location */}
          <div>
            <Input
              id="query-input-location"
              label="Geographic Location / City *"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Austin, TX (or Nationwide)"
              icon={<MapPin className="w-3.5 h-3.5 text-slate-500" />}
              required
            />
          </div>
        </div>

        {/* Target Audience & Extra Context */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <Input
              id="query-input-audience"
              label="Target Audience / Buyer Persona *"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g. Homeowners aged 30-55 seeking high ROI solar systems"
              icon={<Target className="w-3.5 h-3.5 text-slate-500" />}
              required
            />
          </div>

          <div>
            <Input
              id="query-input-context"
              label="Special Focus / Value Proposition (Optional)"
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              placeholder="e.g. 24/7 emergency dispatch, free upfront estimates, licensed Master Plumber"
            />
          </div>
        </div>

        {/* Services & Offerings (Tag Input) */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1.5">
            Core Services & Offerings * <span className="text-slate-400 font-normal">(Used to construct targeted search phrases)</span>
          </label>
          <div className="p-2.5 rounded-xl bg-[#161618] border border-white/10 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {services.map((srv, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-medium"
                >
                  {srv}
                  <button
                    type="button"
                    onClick={() => handleRemoveService(srv)}
                    className="hover:text-white p-0.5 rounded"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}

              <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
                <input
                  id="query-input-service-tag"
                  type="text"
                  value={serviceInput}
                  onChange={(e) => setServiceInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddService();
                    }
                  }}
                  placeholder="Type a service (e.g. Dental Implants) & press Enter..."
                  className="bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none w-full py-1"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => handleAddService()}
                  className="h-6 text-[11px] px-2 py-0"
                >
                  <Plus className="w-3 h-3 mr-0.5" /> Add
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Selection */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-slate-200">
              Select Query Categories to Generate
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Queries per category:</span>
              <select
                id="query-count-select"
                value={queryCountPerCategory}
                onChange={(e) => setQueryCountPerCategory(Number(e.target.value))}
                className="rounded-lg bg-[#161618] border border-white/10 text-slate-200 text-xs px-2 py-1 focus:outline-none focus:border-indigo-500"
              >
                <option value={2}>2 queries each (~10 total)</option>
                <option value={3}>3 queries each (~15 total)</option>
                <option value={4}>4 queries each (~20 total)</option>
                <option value={5}>5 queries each (~25 total)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {categories.map((cat) => {
              const isSelected = selectedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  id={`cat-toggle-${cat.id}`}
                  onClick={() => toggleCategory(cat.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    isSelected
                      ? "bg-indigo-600/15 border-indigo-500 text-white shadow-sm ring-1 ring-indigo-500/20"
                      : "bg-white/[0.02] border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-semibold flex items-center gap-1.5">
                      <span className={cat.color}>{cat.icon}</span>
                      {cat.label}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isSelected ? "bg-indigo-400 ring-2 ring-indigo-400/20" : "bg-slate-600"
                      }`}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight line-clamp-2">
                    {cat.example}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <p className="text-xs text-slate-400">
            Powered by <strong className="text-indigo-400">Gemini 3.7 Flash</strong> server-side engine.
          </p>

          <Button
            type="submit"
            id="btn-generate-ai-queries"
            variant="primary"
            size="md"
            loading={isLoading}
            className="px-6 shadow-lg shadow-indigo-600/25"
            icon={<Sparkles className="w-4 h-4 text-indigo-200" />}
          >
            {isLoading ? "Generating High-Value Queries..." : "Generate AI & Search Queries"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
