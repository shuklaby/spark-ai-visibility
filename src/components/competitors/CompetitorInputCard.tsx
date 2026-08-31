import React, { useState } from "react";
import {
  Users,
  Plus,
  Trash2,
  Globe,
  Sparkles,
  RefreshCw,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

interface CompetitorInputCardProps {
  yourUrl: string;
  onYourUrlChange: (url: string) => void;
  competitorUrls: string[];
  onCompetitorUrlsChange: (urls: string[]) => void;
  onRunAnalysis: () => void;
  loading: boolean;
}

const SAMPLE_PRESETS = [
  {
    name: "SaaS / AI Tools",
    competitors: [
      "https://jasper.ai",
      "https://copy.ai",
      "https://writesonic.com",
    ],
  },
  {
    name: "E-Commerce / Retail",
    competitors: [
      "https://shopify.com",
      "https://bigcommerce.com",
      "https://woocommerce.com",
    ],
  },
  {
    name: "SEO / Marketing Agencies",
    competitors: [
      "https://semrush.com",
      "https://ahrefs.com",
      "https://moz.com",
    ],
  },
];

export function CompetitorInputCard({
  yourUrl,
  onYourUrlChange,
  competitorUrls,
  onCompetitorUrlsChange,
  onRunAnalysis,
  loading,
}: CompetitorInputCardProps) {
  const [showOverrideYourUrl, setShowOverrideYourUrl] = useState(false);

  const handleAddUrl = () => {
    if (competitorUrls.length < 5) {
      onCompetitorUrlsChange([...competitorUrls, ""]);
    }
  };

  const handleRemoveUrl = (index: number) => {
    const updated = competitorUrls.filter((_, idx) => idx !== index);
    onCompetitorUrlsChange(updated.length > 0 ? updated : [""]);
  };

  const handleUrlChange = (index: number, val: string) => {
    const updated = [...competitorUrls];
    updated[index] = val;
    onCompetitorUrlsChange(updated);
  };

  const handleLoadPreset = (urls: string[]) => {
    onCompetitorUrlsChange(urls);
  };

  const validCompetitorCount = competitorUrls.filter((u) => u.trim().length > 0).length;
  const canRun = yourUrl.trim().length > 0 && validCompetitorCount >= 1 && !loading;

  return (
    <Card className="p-5 sm:p-6 bg-slate-900/90 border-slate-800 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Competitor Analysis Setup
            </h3>
            <p className="text-xs text-slate-400">
              Input up to 5 competitor URLs to inspect AEO, GEO, SEO, Schema, and content depth.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <Badge variant="purple" size="sm">
            {competitorUrls.length} / 5 Competitors
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Your Website Section */}
        <div className="lg:col-span-5 space-y-3 bg-slate-950/60 p-4 rounded-xl border border-indigo-900/30">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
              Your Website (Client Target)
            </label>
            <button
              type="button"
              onClick={() => setShowOverrideYourUrl(!showOverrideYourUrl)}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
            >
              {showOverrideYourUrl ? "Lock URL" : "Change Target URL"}
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Globe className="w-4 h-4 text-indigo-400" />
            </div>
            <input
              id="your-website-url-input"
              type="text"
              value={yourUrl}
              onChange={(e) => onYourUrlChange(e.target.value)}
              disabled={!showOverrideYourUrl && yourUrl.length > 0}
              placeholder="https://yourdomain.com"
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 disabled:opacity-80 disabled:bg-slate-950 font-mono"
            />
          </div>

          <p className="text-[11px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            Live crawl data from your website will anchor the comparative gap analysis.
          </p>
        </div>

        {/* Competitor URLs Section */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <span>Competitor Targets (1 to 5 URLs)</span>
            </label>

            {/* Presets dropdown/buttons */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-slate-400 mr-1 hidden sm:inline">Try preset:</span>
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleLoadPreset(preset.competitors)}
                  className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                >
                  {preset.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Competitor Inputs List */}
          <div className="space-y-2">
            {competitorUrls.map((url, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-6 text-center text-xs font-bold text-slate-400 shrink-0">
                  #{index + 1}
                </div>
                <div className="relative flex-1">
                  <input
                    id={`competitor-url-input-${index + 1}`}
                    type="text"
                    value={url}
                    onChange={(e) => handleUrlChange(index, e.target.value)}
                    placeholder={`https://competitor${index + 1}.com`}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                {competitorUrls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveUrl(index)}
                    title="Remove competitor"
                    className="p-2 text-slate-500 hover:text-rose-400 transition-colors rounded-lg hover:bg-slate-800 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Add Competitor Button */}
          {competitorUrls.length < 5 && (
            <button
              type="button"
              onClick={handleAddUrl}
              className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium py-1 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Another Competitor ({5 - competitorUrls.length} remaining)</span>
            </button>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>
            Real-time crawler inspects live HTML. Protected/inaccessible sites are accurately flagged.
          </span>
        </div>

        <Button
          id="run-competitor-analysis-btn"
          type="button"
          variant="glow"
          size="md"
          onClick={onRunAnalysis}
          disabled={!canRun}
          loading={loading}
          icon={<Sparkles className="w-4 h-4" />}
          className="w-full sm:w-auto"
        >
          {loading ? "Inspecting & Comparing Sites..." : `Analyze ${validCompetitorCount} Competitor${validCompetitorCount > 1 ? "s" : ""}`}
        </Button>
      </div>
    </Card>
  );
}
