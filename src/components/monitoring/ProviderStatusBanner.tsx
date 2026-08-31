import React from "react";
import { AlertCircle, CheckCircle2, Cpu, Settings2, ExternalLink } from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { AiMonitoringProviderConfig } from "../../types";

interface ProviderStatusBannerProps {
  providerConfig: AiMonitoringProviderConfig | null;
  onOpenSettings: () => void;
  onRunLiveAudit?: () => void;
  isAuditing?: boolean;
}

export function ProviderStatusBanner({
  providerConfig,
  onOpenSettings,
  onRunLiveAudit,
  isAuditing = false,
}: ProviderStatusBannerProps) {
  const isConfigured = Boolean(
    providerConfig &&
    providerConfig.isEnabled &&
    providerConfig.providerType !== "none" &&
    providerConfig.providerStatus === "connected"
  );

  return (
    <div
      id="monitoring-provider-banner"
      className={`rounded-2xl border p-4 transition-all ${
        isConfigured
          ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-300"
          : "bg-amber-950/20 border-amber-500/30 text-amber-300"
      }`}
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`p-2 rounded-xl mt-0.5 ${
              isConfigured ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
            }`}
          >
            {isConfigured ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm text-white">
                {isConfigured
                  ? `Live Provider Connected (${providerConfig.providerType})`
                  : "Live AI monitoring provider is not configured."}
              </span>
              <Badge variant={isConfigured ? "success" : "warning"} size="sm">
                {isConfigured ? "Live Sync Active" : "Manual / Unconnected Mode"}
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {isConfigured
                ? `Automated search checks are enabled. Last verified: ${
                    providerConfig.lastSyncedAt
                      ? new Date(providerConfig.lastSyncedAt).toLocaleString()
                      : "Recently"
                  }. Real-time citations and positions are synchronized directly from authorized APIs.`
                : "Live automated search queries require an authorized AI monitoring provider (e.g., Gemini Search Grounding or API Webhook). You can log verified real-world observations manually or configure a live provider."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          {isConfigured && onRunLiveAudit && (
            <Button
              id="btn-run-live-provider-audit"
              variant="secondary"
              size="sm"
              onClick={onRunLiveAudit}
              loading={isAuditing}
            >
              <Cpu className="w-3.5 h-3.5 mr-1.5" /> Run Live Check
            </Button>
          )}
          <Button
            id="btn-open-provider-settings"
            variant={isConfigured ? "secondary" : "primary"}
            size="sm"
            onClick={onOpenSettings}
          >
            <Settings2 className="w-3.5 h-3.5 mr-1.5" />
            {isConfigured ? "Provider Config" : "Configure Provider"}
          </Button>
        </div>
      </div>
    </div>
  );
}
