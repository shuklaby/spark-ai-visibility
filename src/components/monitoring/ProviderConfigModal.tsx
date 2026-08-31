import React, { useState, useEffect } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import {
  AiMonitoringProviderConfig,
  MonitoringProviderType,
} from "../../types";
import {
  Cpu,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Bot,
  Compass,
  Globe,
  Radio,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

interface ProviderConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentConfig: AiMonitoringProviderConfig | null;
  onSaveConfig: (config: Partial<AiMonitoringProviderConfig>) => Promise<void>;
}

const PROVIDER_OPTIONS: {
  id: MonitoringProviderType;
  name: string;
  badge: "primary" | "cyan" | "purple" | "neutral" | "warning";
  description: string;
  features: string[];
}[] = [
  {
    id: "gemini_grounding",
    name: "Google Gemini (Search Grounding)",
    badge: "primary",
    description: "Uses Google's Gemini Flash with Google Search Grounding to evaluate real-time answer visibility and citations.",
    features: ["Server GEMINI_API_KEY ready", "Google AI Overviews & Gemini parity", "Web Grounding metadata links"],
  },
  {
    id: "perplexity_api",
    name: "Perplexity Sonar API",
    badge: "cyan",
    description: "Direct integration with Perplexity Sonar search engine models for citation indexing.",
    features: ["Real-time footnote links", "Multi-source indexing", "Requires Perplexity API key"],
  },
  {
    id: "openai_chatgpt",
    name: "OpenAI ChatGPT Search",
    badge: "purple",
    description: "Analyzes ChatGPT conversational search responses with web search enabled.",
    features: ["OpenAI GPT-4o Search", "Conversational citation detection", "Requires OpenAI API key"],
  },
  {
    id: "custom_webhook",
    name: "Custom Monitoring Webhook / Provider",
    badge: "warning",
    description: "Forward query test runs to your internal crawler or external SERP monitoring service.",
    features: ["Custom JSON payload", "Automated cron integration", "Supports custom headers"],
  },
  {
    id: "none",
    name: "Manual & Verified Logs (No Live Provider)",
    badge: "neutral",
    description: "Do not execute automated queries. All observations are verified and added manually or via import.",
    features: ["Zero API costs", "100% human-verified observations", "Displays unconfigured provider banner"],
  },
];

export function ProviderConfigModal({
  isOpen,
  onClose,
  currentConfig,
  onSaveConfig,
}: ProviderConfigModalProps) {
  const [selectedType, setSelectedType] = useState<MonitoringProviderType>(
    currentConfig?.providerType || "none"
  );
  const [isEnabled, setIsEnabled] = useState<boolean>(currentConfig?.isEnabled ?? false);
  const [customEndpoint, setCustomEndpoint] = useState<string>(
    currentConfig?.customEndpointUrl || ""
  );
  const [schedule, setSchedule] = useState<"daily" | "weekly" | "manual_only">(
    currentConfig?.autoAuditSchedule || "manual_only"
  );
  const [testing, setTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedType(currentConfig?.providerType || "none");
      setIsEnabled(currentConfig?.isEnabled ?? false);
      setCustomEndpoint(currentConfig?.customEndpointUrl || "");
      setSchedule(currentConfig?.autoAuditSchedule || "manual_only");
      setTestResult(null);
    }
  }, [isOpen, currentConfig]);

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/monitoring/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerConfig: {
            providerType: selectedType,
            isEnabled: selectedType !== "none",
            customEndpointUrl: customEndpoint,
          },
        }),
      });
      const data = await res.json();
      if (data.configured) {
        setTestResult({
          success: true,
          message: data.message || "Provider connection verified successfully!",
        });
      } else {
        setTestResult({
          success: false,
          message: data.message || "Live AI monitoring provider is not configured.",
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || "Failed to reach monitoring provider endpoint.",
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const isConnected = selectedType !== "none" && isEnabled;
      await onSaveConfig({
        providerType: selectedType,
        isEnabled: selectedType !== "none" ? isEnabled : false,
        providerStatus: isConnected ? "connected" : "unconfigured",
        customEndpointUrl: selectedType === "custom_webhook" ? customEndpoint : undefined,
        autoAuditSchedule: schedule,
        lastSyncedAt: isConnected ? new Date().toISOString() : undefined,
        statusMessage: isConnected
          ? `Provider active: ${selectedType}`
          : "Live AI monitoring provider is not configured.",
      });
      onClose();
    } catch (err: any) {
      console.error("Failed to save provider config:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI Monitoring Provider Settings"
      description="Connect authorized live AI search providers or configure manual observation mode."
      maxWidth="lg"
      id="modal-provider-config"
    >
      <div className="space-y-5 text-xs">
        {/* Test Result Banner */}
        {testResult && (
          <div
            className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
              testResult.success
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-amber-500/10 border-amber-500/30 text-amber-300"
            }`}
          >
            {testResult.success ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <div>
              <span className="font-semibold block">
                {testResult.success ? "Connection Verified" : "Provider Warning"}
              </span>
              <p className="text-[11px] mt-0.5 leading-relaxed">{testResult.message}</p>
            </div>
          </div>
        )}

        {/* Provider Option Cards */}
        <div>
          <label className="block text-slate-300 font-medium mb-2">
            Select Monitoring Engine Provider
          </label>
          <div className="space-y-2">
            {PROVIDER_OPTIONS.map((opt) => {
              const isSelected = selectedType === opt.id;
              return (
                <div
                  key={opt.id}
                  onClick={() => {
                    setSelectedType(opt.id);
                    if (opt.id !== "none") setIsEnabled(true);
                    else setIsEnabled(false);
                  }}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? "bg-indigo-950/30 border-indigo-500 text-white"
                      : "bg-[#18181b] border-white/5 text-slate-400 hover:border-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          isSelected
                            ? "border-indigo-400 bg-indigo-500"
                            : "border-slate-600 bg-black/40"
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className="font-bold text-white text-xs">{opt.name}</span>
                    </div>
                    <Badge variant={opt.badge} size="sm">
                      {opt.id}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5 pl-6">{opt.description}</p>
                  <div className="flex flex-wrap gap-2 mt-2 pl-6">
                    {opt.features.map((f, i) => (
                      <span
                        key={i}
                        className="text-[10px] bg-white/5 border border-white/5 px-2 py-0.5 rounded text-slate-300"
                      >
                        ✓ {f}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom Webhook URL if selected */}
        {selectedType === "custom_webhook" && (
          <div>
            <label className="block text-slate-300 font-medium mb-1.5">
              Custom Webhook POST URL Endpoint <span className="text-rose-400">*</span>
            </label>
            <input
              type="url"
              value={customEndpoint}
              onChange={(e) => setCustomEndpoint(e.target.value)}
              placeholder="https://api.your-monitoring-domain.com/v1/audit"
              className="w-full bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
              required
            />
          </div>
        )}

        {/* Live Provider Enable Toggle */}
        {selectedType !== "none" && (
          <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
            <div>
              <span className="font-semibold text-white block">Enable Live Automated Audits</span>
              <span className="text-[11px] text-slate-400">
                Execute queries using this provider when clicking "Run Live Check"
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsEnabled(!isEnabled)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                isEnabled
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                  : "bg-slate-800 border-white/10 text-slate-400"
              }`}
            >
              {isEnabled ? "Enabled" : "Disabled"}
            </button>
          </div>
        )}

        {/* Test Connection Button */}
        {selectedType !== "none" && (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleTestConnection}
              loading={testing}
            >
              <Radio className="w-3.5 h-3.5 mr-1.5" /> Test Provider Connection
            </Button>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={handleSave} loading={saving}>
            Save Configuration
          </Button>
        </div>
      </div>
    </Modal>
  );
}
