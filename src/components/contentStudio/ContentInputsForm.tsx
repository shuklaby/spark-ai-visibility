import React from "react";
import { ContentStudioInputs, ContentStudioType } from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import {
  Sparkles,
  Building2,
  Globe,
  MapPin,
  Target,
  Key,
  Volume2,
  FileSpreadsheet,
  Layers,
  Wand2,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { Button } from "../ui/Button";

interface ContentInputsFormProps {
  inputs: ContentStudioInputs;
  onChange: (field: keyof ContentStudioInputs, value: string | number) => void;
  onGenerate: () => void;
  loading: boolean;
}

const TONE_OPTIONS = [
  "Authoritative & Expert",
  "Conversational & Engaging",
  "Technical & Precise",
  "Commercial & Persuasive",
  "Academic & Analytical",
  "Friendly & Accessible",
];

const WORD_COUNT_PRESETS = [
  { label: "Short (~300w)", value: "300 - 500 words" },
  { label: "Standard (~800w)", value: "800 - 1,200 words" },
  { label: "Long (~1,500w)", value: "1,500 - 2,000 words" },
  { label: "Deep Guide (~2,500w)", value: "2,500+ words" },
];

const TOPIC_SUGGESTIONS: Record<ContentStudioType, string[]> = {
  blog: [
    "The 2026 Shift from Traditional SEO to Generative Engine Optimization",
    "How to Optimize Enterprise Websites for Perplexity and ChatGPT Search",
    "Entity-First Content Architecture: Moving Beyond Simple Keyword Density",
  ],
  faq: [
    "Enterprise Cloud Security & Zero Trust Architecture FAQs",
    "AI Search Engine Ingestion & Structured Data Questions",
    "Product Return Policies & Warranty Coverage Support Questions",
  ],
  service_page: [
    "Generative Engine Optimization & AI Visibility Consulting",
    "Enterprise Technical SEO & Structured Data Architecture Audit",
    "B2B SaaS Content Strategy & Topical Authority Blueprint",
  ],
  product_description: [
    "Enterprise Generative SEO Audit & Schema Automation Platform",
    "Next-Gen High Performance Cloud Native Database",
    "Ergonomic Standing Desk with AI Sensor Adjustments",
  ],
  howto_guide: [
    "How to Implement Valid JSON-LD Schema on Dynamic Single-Page Apps",
    "How to Audit Your Website for AI Overviews and ChatGPT Citations",
    "How to Structure High-Density Inverted-Pyramid FAQs for Voice Search",
  ],
  comparison_article: [
    "AEO vs. Traditional SEO: Core Differences, Metrics, and ROI",
    "Cloud SQL PostgreSQL vs. Firebase Firestore: Database Selection Guide",
    "Schema.org Microdata vs. JSON-LD: Why Google Recommends JSON-LD",
  ],
  definition_page: [
    "What is Answer Engine Optimization (AEO)? Definition & Core Pillars",
    "What is Generative Engine Optimization (GEO)?",
    "What is Schema.org Structured Data?",
  ],
  case_study: [
    "How SaaS Brand Scaled Organic AI Search Citations by 340% in 90 Days",
    "Reducing Schema Validation Errors to 0 Across 50,000 Product URLs",
    "Dominating Local Pack & AI Search for Multi-Location Medical Practice",
  ],
  meta_title: [
    "High-CTR Meta Title Generation for B2B Cyber Security Platform",
    "E-commerce Category Page Title Tags for Sustainable Fashion",
    "Local Dentist Practice Click-Worthy Page Titles",
  ],
  meta_description: [
    "Action-Oriented Meta Descriptions for CRM Software Free Trial",
    "Conversion-Driven Search Snippets for Corporate Tax Advisory",
    "Compelling SERP Snippets for High-Performance Running Shoes",
  ],
  location_page: [
    "Emergency Commercial HVAC Repair in Austin, TX",
    "Boutique Corporate Law Services in Midtown Manhattan, NY",
    "Enterprise Cloud Migration Agency in London, UK",
  ],
};

export function ContentInputsForm({
  inputs,
  onChange,
  onGenerate,
  loading,
}: ContentInputsFormProps) {
  const { activeWebsite } = useWebsites();

  const handlePrefillWebsite = () => {
    if (activeWebsite) {
      if (!inputs.business && activeWebsite.name) {
        onChange("business", activeWebsite.name);
      }
      if (!inputs.industry && activeWebsite.industry) {
        onChange("industry", activeWebsite.industry);
      }
      if (!inputs.primaryKeyword && activeWebsite.targetKeywords?.length) {
        onChange("primaryKeyword", activeWebsite.targetKeywords[0]);
      }
      if (!inputs.secondaryKeywords && activeWebsite.targetKeywords && activeWebsite.targetKeywords.length > 1) {
        onChange("secondaryKeywords", activeWebsite.targetKeywords.slice(1).join(", "));
      }
      if (!inputs.location && activeWebsite.targetRegions?.length) {
        onChange("location", activeWebsite.targetRegions[0]);
      }
    }
  };

  const handleApplySuggestion = (text: string) => {
    onChange("topic", text);
    if (!inputs.primaryKeyword) {
      // Auto-extract rough keyword
      const cleaned = text.replace(/^(How to |What is |The |A |Guide to )/i, "").split(/[:\-?]/)[0].trim();
      onChange("primaryKeyword", cleaned);
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-5 sm:p-6 space-y-6 shadow-xl">
      {/* Top Bar with Prefill and Guardrails */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Factual Grounding Engine • Anti-Keyword Stuffing • Inverted Pyramid Standard</span>
        </div>

        {activeWebsite && (
          <button
            type="button"
            onClick={handlePrefillWebsite}
            className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-semibold transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Prefill from {activeWebsite.name || activeWebsite.domain}</span>
          </button>
        )}
      </div>

      {/* Primary Topic Input */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="content-topic" className="text-xs font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
            <Target className="w-3.5 h-3.5 text-cyan-400" />
            Topic / Core Subject <span className="text-rose-400">*</span>
          </label>
          <span className="text-[11px] text-slate-400">What specific question or subject to cover?</span>
        </div>

        <div className="relative">
          <textarea
            id="content-topic"
            rows={2}
            value={inputs.topic}
            onChange={(e) => onChange("topic", e.target.value)}
            placeholder="e.g., How to implement automated JSON-LD schema for SaaS pricing pages to increase generative search citations"
            className="w-full bg-slate-950/90 border border-slate-700/80 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/30 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 resize-none transition-all outline-none"
          />
        </div>

        {/* Quick Topic Suggestions */}
        <div className="space-y-1.5 pt-1">
          <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>Example ideas for {inputs.contentType.replace("_", " ")}:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TOPIC_SUGGESTIONS[inputs.contentType]?.map((sug, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplySuggestion(sug)}
                className="text-[11px] bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-cyan-300 border border-slate-700/60 rounded-lg px-2.5 py-1 text-left transition-all line-clamp-1 cursor-pointer"
              >
                + {sug}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid Inputs: Business, Industry, Target Audience, Country, Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
        {/* Business */}
        <div className="space-y-1.5">
          <label htmlFor="content-business" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            Business / Brand Name
          </label>
          <input
            id="content-business"
            type="text"
            value={inputs.business}
            onChange={(e) => onChange("business", e.target.value)}
            placeholder="e.g., Apex Data Systems"
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-all"
          />
        </div>

        {/* Industry */}
        <div className="space-y-1.5">
          <label htmlFor="content-industry" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            Industry / Niche
          </label>
          <input
            id="content-industry"
            type="text"
            value={inputs.industry}
            onChange={(e) => onChange("industry", e.target.value)}
            placeholder="e.g., B2B Cloud Analytics"
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-all"
          />
        </div>

        {/* Target Audience */}
        <div className="space-y-1.5">
          <label htmlFor="content-audience" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-slate-400" />
            Target Audience
          </label>
          <input
            id="content-audience"
            type="text"
            value={inputs.targetAudience}
            onChange={(e) => onChange("targetAudience", e.target.value)}
            placeholder="e.g., Enterprise IT Directors, CTOs"
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-all"
          />
        </div>

        {/* Country */}
        <div className="space-y-1.5">
          <label htmlFor="content-country" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-slate-400" />
            Country
          </label>
          <input
            id="content-country"
            type="text"
            value={inputs.country}
            onChange={(e) => onChange("country", e.target.value)}
            placeholder="e.g., United States, United Kingdom, Global"
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-all"
          />
        </div>

        {/* Specific Location */}
        <div className="space-y-1.5">
          <label htmlFor="content-location" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            Specific Location / City
          </label>
          <input
            id="content-location"
            type="text"
            value={inputs.location}
            onChange={(e) => onChange("location", e.target.value)}
            placeholder="e.g., San Francisco, CA / London / Global"
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-all"
          />
        </div>

        {/* Primary Keyword */}
        <div className="space-y-1.5">
          <label htmlFor="content-primary-keyword" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-cyan-400" />
            Primary Keyword
          </label>
          <input
            id="content-primary-keyword"
            type="text"
            value={inputs.primaryKeyword}
            onChange={(e) => onChange("primaryKeyword", e.target.value)}
            placeholder="e.g., generative engine optimization"
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-all"
          />
        </div>
      </div>

      {/* Secondary Keywords & Tone & Word Count */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-1">
        {/* Secondary Keywords */}
        <div className="space-y-1.5">
          <label htmlFor="content-secondary-keywords" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-slate-400" />
            Secondary Keywords (Comma Separated)
          </label>
          <input
            id="content-secondary-keywords"
            type="text"
            value={inputs.secondaryKeywords}
            onChange={(e) => onChange("secondaryKeywords", e.target.value)}
            placeholder="e.g., AI search visibility, schema markup, ChatGPT citation"
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-all"
          />
        </div>

        {/* Tone */}
        <div className="space-y-1.5">
          <label htmlFor="content-tone" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-slate-400" />
            Tone of Voice
          </label>
          <select
            id="content-tone"
            value={inputs.tone}
            onChange={(e) => onChange("tone", e.target.value)}
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none transition-all cursor-pointer"
          >
            {TONE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Word Count */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400" />
            Target Word Count
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {WORD_COUNT_PRESETS.map((preset) => {
              const isSelected = inputs.wordCount === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => onChange("wordCount", preset.value)}
                  className={`text-[11px] py-1.5 px-2 rounded-lg border text-center font-medium transition-all cursor-pointer ${
                    isSelected
                      ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-300"
                      : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs text-slate-400">
          Ready to generate complete structured bundle: Title, Meta, H1, Outline, Markdown Content, FAQs, Schema JSON-LD, Internal Links, and CTA.
        </div>

        <Button
          id="btn-generate-content-studio"
          type="button"
          onClick={onGenerate}
          disabled={loading || !inputs.topic.trim()}
          loading={loading}
          variant="primary"
          size="lg"
          className="w-full sm:w-auto shadow-lg shadow-cyan-950/50"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          {loading ? "Generating Full Content Bundle..." : "Generate AI Content Bundle"}
        </Button>
      </div>
    </div>
  );
}
