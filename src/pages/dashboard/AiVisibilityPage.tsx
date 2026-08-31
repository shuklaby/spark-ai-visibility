import React, { useState, useEffect } from "react";
import {
  DashboardPage,
  AiMonitoringQuery,
  AiMonitoringObservation,
  AiMonitoringProviderConfig,
  AiMonitoringPlatform,
} from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../lib/firebase";
import { MonitoringDashboard } from "../../components/monitoring/MonitoringDashboard";
import { HistoricalCharts } from "../../components/monitoring/HistoricalCharts";
import { BrandMentionTracking } from "../../components/monitoring/BrandMentionTracking";
import { CitationTracking } from "../../components/monitoring/CitationTracking";
import { CompetitorTracking } from "../../components/monitoring/CompetitorTracking";
import { MonitoringQueriesManager } from "../../components/monitoring/MonitoringQueriesManager";
import { AddObservationModal } from "../../components/monitoring/AddObservationModal";
import { AddMonitoringQueryModal } from "../../components/monitoring/AddMonitoringQueryModal";
import { ObservationDetailModal } from "../../components/monitoring/ObservationDetailModal";
import { ProviderConfigModal } from "../../components/monitoring/ProviderConfigModal";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Link,
  Users,
  Globe,
  Plus,
  Settings2,
  RefreshCw,
  Sparkles,
  AlertCircle,
  Play,
} from "lucide-react";

type MonitoringTab = "dashboard" | "charts" | "mentions" | "citations" | "competitors" | "queries";

export function AiVisibilityPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { activeWebsite } = useWebsites();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<MonitoringTab>("dashboard");
  const [queries, setQueries] = useState<AiMonitoringQuery[]>([]);
  const [observations, setObservations] = useState<AiMonitoringObservation[]>([]);
  const [providerConfig, setProviderConfig] = useState<AiMonitoringProviderConfig | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Modal States
  const [isAddObservationOpen, setIsAddObservationOpen] = useState(false);
  const [isAddQueryOpen, setIsAddQueryOpen] = useState(false);
  const [isProviderConfigOpen, setIsProviderConfigOpen] = useState(false);
  const [selectedObservation, setSelectedObservation] = useState<AiMonitoringObservation | null>(null);
  const [editingQuery, setEditingQuery] = useState<AiMonitoringQuery | null>(null);
  const [prefilledQueryForObs, setPrefilledQueryForObs] = useState<string>("");

  // Live Audit State
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditFeedback, setAuditFeedback] = useState<{ type: "success" | "warning" | "error"; message: string } | null>(null);

  // Load Data for Active Website
  const loadMonitoringData = async () => {
    if (!activeWebsite) {
      setQueries([]);
      setObservations([]);
      setProviderConfig(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [fetchedQueries, fetchedObs, fetchedConfig] = await Promise.all([
        dbService.getMonitoringQueries(activeWebsite.id),
        dbService.getMonitoringObservations(activeWebsite.id),
        dbService.getMonitoringProviderConfig(activeWebsite.id),
      ]);

      setQueries(fetchedQueries);
      setObservations(fetchedObs);
      setProviderConfig(fetchedConfig);
    } catch (err) {
      console.error("Error loading AI monitoring data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMonitoringData();
  }, [activeWebsite?.id]);

  // Save New Observation
  const handleSaveObservation = async (
    obsData: Omit<AiMonitoringObservation, "id" | "createdAt" | "updatedAt">
  ) => {
    if (!activeWebsite || !user) return;

    const newObs: AiMonitoringObservation = {
      ...obsData,
      id: "obs_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
      websiteId: activeWebsite.id,
      userId: user.uid,
      createdAt: new Date().toISOString(),
    };

    await dbService.saveMonitoringObservation(newObs);
    setObservations((prev) => [newObs, ...prev]);
    setAuditFeedback({
      type: "success",
      message: `Observation for "${newObs.query}" logged on ${newObs.platform}.`,
    });
  };

  // Delete Observation
  const handleDeleteObservation = async (id: string) => {
    await dbService.deleteMonitoringObservation(id);
    setObservations((prev) => prev.filter((o) => o.id !== id));
  };

  // Save Monitoring Query
  const handleSaveQuery = async (
    queryData: Omit<AiMonitoringQuery, "id" | "createdAt" | "updatedAt">
  ) => {
    if (!activeWebsite || !user) return;

    if (editingQuery) {
      const updated: AiMonitoringQuery = {
        ...editingQuery,
        ...queryData,
        updatedAt: new Date().toISOString(),
      };
      await dbService.saveMonitoringQuery(updated);
      setQueries((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
      setEditingQuery(null);
    } else {
      const newQuery: AiMonitoringQuery = {
        ...queryData,
        id: "mon_q_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
        websiteId: activeWebsite.id,
        userId: user.uid,
        createdAt: new Date().toISOString(),
      };
      await dbService.saveMonitoringQuery(newQuery);
      setQueries((prev) => [newQuery, ...prev]);
    }
  };

  // Delete Monitoring Query
  const handleDeleteQuery = async (id: string) => {
    if (confirm("Are you sure you want to delete this monitoring query?")) {
      await dbService.deleteMonitoringQuery(id);
      setQueries((prev) => prev.filter((q) => q.id !== id));
    }
  };

  // Save Provider Config
  const handleSaveProviderConfig = async (configUpdates: Partial<AiMonitoringProviderConfig>) => {
    if (!activeWebsite || !user) return;

    const updatedConfig: AiMonitoringProviderConfig = {
      id: providerConfig?.id || activeWebsite.id,
      websiteId: activeWebsite.id,
      userId: user.uid,
      providerType: configUpdates.providerType || "none",
      isEnabled: configUpdates.isEnabled ?? false,
      providerStatus: configUpdates.providerStatus || "unconfigured",
      customEndpointUrl: configUpdates.customEndpointUrl,
      autoAuditSchedule: configUpdates.autoAuditSchedule || "manual_only",
      lastSyncedAt: configUpdates.lastSyncedAt,
      statusMessage: configUpdates.statusMessage,
      updatedAt: new Date().toISOString(),
    };

    await dbService.saveMonitoringProviderConfig(updatedConfig);
    setProviderConfig(updatedConfig);
  };

  // Run Live Provider Check
  const handleRunLiveCheck = async (targetQueryItem?: AiMonitoringQuery) => {
    setAuditFeedback(null);
    const queryToRun = targetQueryItem || queries[0];

    if (!queryToRun) {
      setIsAddQueryOpen(true);
      return;
    }

    setIsAuditing(true);
    try {
      const platformToTest: AiMonitoringPlatform = queryToRun.platforms?.[0] || "Gemini";

      const res = await fetch("/api/monitoring/live-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: queryToRun.query,
          platform: platformToTest,
          targetBrandName: queryToRun.targetBrandName || activeWebsite?.name || "",
          targetDomain: queryToRun.targetDomain || activeWebsite?.domain || "",
          competitors: queryToRun.competitorNames || [],
          providerConfig: providerConfig || {
            providerType: "gemini_grounding",
            isEnabled: true,
          },
        }),
      });

      const data = await res.json();

      if (data.configured && data.success && data.observation) {
        const observationToSave: AiMonitoringObservation = {
          id: "obs_live_" + Date.now(),
          queryId: queryToRun.id,
          websiteId: activeWebsite!.id,
          userId: user!.uid,
          query: data.observation.query || queryToRun.query,
          platform: data.observation.platform || platformToTest,
          date: data.observation.date || new Date().toISOString().split("T")[0],
          observedResult: data.observation.observedResult || "",
          brandMentioned: Boolean(data.observation.brandMentioned),
          citationDetected: Boolean(data.observation.citationDetected),
          position: data.observation.position ?? null,
          competitorsMentioned: data.observation.competitorsMentioned || [],
          notes: data.observation.notes || "Recorded via Live Provider Check.",
          sourceType: "live_provider",
          citationUrls: data.observation.citationUrls || [],
          createdAt: new Date().toISOString(),
        };

        await dbService.saveMonitoringObservation(observationToSave);
        setObservations((prev) => [observationToSave, ...prev]);

        setAuditFeedback({
          type: "success",
          message: `Live check complete on ${observationToSave.platform}: Brand ${
            observationToSave.brandMentioned ? "Mentioned ✓" : "Not mentioned"
          }, Citations ${observationToSave.citationDetected ? "Detected ✓" : "None"}.`,
        });
      } else {
        setAuditFeedback({
          type: "warning",
          message: data.message || "Live AI monitoring provider is not configured.",
        });
      }
    } catch (err: any) {
      setAuditFeedback({
        type: "error",
        message: err.message || "Failed to execute live audit check.",
      });
    } finally {
      setIsAuditing(false);
    }
  };

  const navTabs = [
    { id: "dashboard", label: "Monitoring Dashboard", icon: Activity, count: null },
    { id: "charts", label: "Historical Charts", icon: BarChart3, count: null },
    { id: "mentions", label: "Brand Mentions", icon: CheckCircle2, count: observations.filter(o => o.brandMentioned).length },
    { id: "citations", label: "Citation Tracking", icon: Link, count: observations.filter(o => o.citationDetected).length },
    { id: "competitors", label: "Competitor Tracking", icon: Users, count: null },
    { id: "queries", label: "Monitored Queries", icon: Globe, count: queries.length },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-white tracking-tight">
              AI Visibility Monitoring
            </h1>
            <Badge variant="cyan" size="sm">
              Real-Time AEO & GEO Tracking
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Track how your brand is cited and ranked across ChatGPT, Gemini, Perplexity, and Google AI search features.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            id="btn-add-observation-top"
            variant="primary"
            size="sm"
            onClick={() => {
              setPrefilledQueryForObs("");
              setIsAddObservationOpen(true);
            }}
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Log Observation
          </Button>

          <Button
            id="btn-add-monitoring-query-top"
            variant="secondary"
            size="sm"
            onClick={() => {
              setEditingQuery(null);
              setIsAddQueryOpen(true);
            }}
          >
            <Globe className="w-3.5 h-3.5 mr-1" /> + Add Query
          </Button>

          <Button
            id="btn-provider-settings-top"
            variant="secondary"
            size="sm"
            onClick={() => setIsProviderConfigOpen(true)}
            title="Configure Live Provider"
          >
            <Settings2 className="w-3.5 h-3.5 mr-1" /> Provider Settings
          </Button>
        </div>
      </div>

      {/* Audit Feedback Toast / Alert Banner */}
      {auditFeedback && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs transition-all ${
            auditFeedback.type === "success"
              ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300"
              : auditFeedback.type === "warning"
              ? "bg-amber-950/30 border-amber-500/30 text-amber-300"
              : "bg-rose-950/30 border-rose-500/30 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {auditFeedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span className="font-medium">{auditFeedback.message}</span>
          </div>
          <button
            onClick={() => setAuditFeedback(null)}
            className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-0.5"
          >
            ✕
          </button>
        </div>
      )}

      {/* Sub-Navigation Tabs */}
      <div className="border-b border-white/10 flex items-center gap-1 overflow-x-auto no-scrollbar">
        {navTabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as MonitoringTab)}
              className={`py-2.5 px-4 font-semibold text-xs flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
                isActive
                  ? "border-indigo-500 text-white bg-white/[0.02]"
                  : "border-transparent text-slate-400 hover:text-slate-200 hover:border-white/10"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-indigo-400" : "text-slate-400"}`} />
              <span>{t.label}</span>
              {t.count !== null && t.count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? "bg-indigo-500/20 text-indigo-300" : "bg-white/5 text-slate-400"
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content Panels */}
      {loading ? (
        <div className="text-center py-16 text-slate-400">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-400 mb-2" />
          <span className="text-xs">Loading AI visibility observations and queries...</span>
        </div>
      ) : (
        <div>
          {activeTab === "dashboard" && (
            <MonitoringDashboard
              queries={queries}
              observations={observations}
              providerConfig={providerConfig}
              onOpenSettings={() => setIsProviderConfigOpen(true)}
              onAddNewObservation={() => {
                setPrefilledQueryForObs("");
                setIsAddObservationOpen(true);
              }}
              onAddNewQuery={() => {
                setEditingQuery(null);
                setIsAddQueryOpen(true);
              }}
              onInspectObservation={(obs) => setSelectedObservation(obs)}
              onNavigateTab={(tab) => setActiveTab(tab as MonitoringTab)}
              onRunLiveAudit={() => handleRunLiveCheck()}
              isAuditing={isAuditing}
            />
          )}

          {activeTab === "charts" && (
            <HistoricalCharts observations={observations} />
          )}

          {activeTab === "mentions" && (
            <BrandMentionTracking
              observations={observations}
              onInspect={(obs) => setSelectedObservation(obs)}
              onDelete={handleDeleteObservation}
              onAddNew={() => {
                setPrefilledQueryForObs("");
                setIsAddObservationOpen(true);
              }}
              targetBrandName={activeWebsite?.name || "Your Brand"}
            />
          )}

          {activeTab === "citations" && (
            <CitationTracking
              observations={observations}
              onInspect={(obs) => setSelectedObservation(obs)}
              targetDomain={activeWebsite?.domain || activeWebsite?.url || "yourdomain.com"}
            />
          )}

          {activeTab === "competitors" && (
            <CompetitorTracking
              observations={observations}
              onInspect={(obs) => setSelectedObservation(obs)}
              targetBrandName={activeWebsite?.name || "Your Brand"}
            />
          )}

          {activeTab === "queries" && (
            <MonitoringQueriesManager
              queries={queries}
              onAddQuery={() => {
                setEditingQuery(null);
                setIsAddQueryOpen(true);
              }}
              onEditQuery={(q) => {
                setEditingQuery(q);
                setIsAddQueryOpen(true);
              }}
              onDeleteQuery={handleDeleteQuery}
              onRunLiveAuditForQuery={(q) => handleRunLiveCheck(q)}
              onLogObservationForQuery={(q) => {
                setPrefilledQueryForObs(q.query);
                setIsAddObservationOpen(true);
              }}
              providerConfig={providerConfig}
              isAuditing={isAuditing}
            />
          )}
        </div>
      )}

      {/* Modals */}
      <AddObservationModal
        isOpen={isAddObservationOpen}
        onClose={() => setIsAddObservationOpen(false)}
        onSave={handleSaveObservation}
        existingQueries={queries}
        prefilledQuery={prefilledQueryForObs}
        defaultBrandName={activeWebsite?.name || ""}
        defaultDomain={activeWebsite?.domain || ""}
      />

      <AddMonitoringQueryModal
        isOpen={isAddQueryOpen}
        onClose={() => {
          setIsAddQueryOpen(false);
          setEditingQuery(null);
        }}
        onSave={handleSaveQuery}
        websiteBrandName={activeWebsite?.name || ""}
        websiteDomain={activeWebsite?.domain || ""}
        editingQuery={editingQuery}
      />

      <ObservationDetailModal
        observation={selectedObservation}
        isOpen={Boolean(selectedObservation)}
        onClose={() => setSelectedObservation(null)}
        onDelete={handleDeleteObservation}
      />

      <ProviderConfigModal
        isOpen={isProviderConfigOpen}
        onClose={() => setIsProviderConfigOpen(false)}
        currentConfig={providerConfig}
        onSaveConfig={handleSaveProviderConfig}
      />
    </div>
  );
}
