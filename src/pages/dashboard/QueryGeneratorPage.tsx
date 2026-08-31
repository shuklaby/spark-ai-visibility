import React, { useState, useEffect } from "react";
import { 
  AiQueryItem, 
  AiQueryGenerationInput, 
  AiQueryGenerationResult, 
  QueryCategory, 
  DashboardPage 
} from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useWebsites } from "../../context/WebsiteContext";
import { dbService } from "../../lib/firebase";
import { QueryGeneratorForm } from "../../components/queries/QueryGeneratorForm";
import { QueryCard } from "../../components/queries/QueryCard";
import { SavedQueriesManager } from "../../components/queries/SavedQueriesManager";
import { QueryMonitoringView } from "../../components/queries/QueryMonitoringView";
import { EditQueryModal } from "../../components/queries/EditQueryModal";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { 
  Sparkles, 
  Bookmark, 
  Activity, 
  Layers, 
  Download, 
  Copy, 
  Check, 
  HelpCircle, 
  ShoppingBag, 
  MapPin, 
  GitCompare, 
  CreditCard,
  PlusCircle,
  RefreshCw,
  Zap,
  Info
} from "lucide-react";

interface QueryGeneratorPageProps {
  onNavigate: (page: DashboardPage) => void;
}

export function QueryGeneratorPage({ onNavigate }: QueryGeneratorPageProps) {
  const { user } = useAuth();
  const { activeWebsite } = useWebsites();

  const [activeTab, setActiveTab] = useState<"generator" | "saved" | "monitoring">("generator");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQueries, setGeneratedQueries] = useState<AiQueryItem[]>([]);
  const [savedQueries, setSavedQueries] = useState<AiQueryItem[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  const [aiOptimizationTips, setAiOptimizationTips] = useState<string[]>([]);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>("all");
  const [editModalItem, setEditModalItem] = useState<AiQueryItem | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const showNotification = (message: string, type: "success" | "error" = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Load saved queries from Firestore when active website changes
  useEffect(() => {
    if (activeWebsite) {
      loadSavedQueriesFromFirestore();
    }
  }, [activeWebsite]);

  const loadSavedQueriesFromFirestore = async () => {
    if (!activeWebsite) return;
    setIsLoadingSaved(true);
    try {
      const items = await dbService.getSavedAiQueries(activeWebsite.id);
      setSavedQueries(items);
    } catch (err) {
      console.error("Error loading saved queries from Firestore:", err);
    } finally {
      setIsLoadingSaved(false);
    }
  };

  // Check if a query is saved in Firestore
  const isQuerySaved = (queryText: string): boolean => {
    return savedQueries.some((sq) => sq.query.toLowerCase().trim() === queryText.toLowerCase().trim());
  };

  // Handle Query Generation via Server-side Gemini endpoint
  const handleGenerateQueries = async (input: AiQueryGenerationInput) => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/ai/queries/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          websiteId: activeWebsite?.id || "default",
          userId: user?.uid || "anonymous",
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with status ${response.status}`);
      }

      const result: AiQueryGenerationResult = await response.json();
      setGeneratedQueries(result.queries);
      setAiOptimizationTips(result.summary?.aiOptimizationTips || []);
      showNotification(`Successfully generated ${result.queries.length} realistic AI and search queries!`);
      setActiveTab("generator");
      setActiveCategoryFilter("all");
    } catch (err: any) {
      console.error("Query generation error:", err);
      showNotification(err.message || "Failed to generate queries. Please try again.", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle Save / Unsave single query
  const handleSaveToggle = async (item: AiQueryItem) => {
    if (!activeWebsite) {
      showNotification("Please select or add a website project first", "error");
      return;
    }

    const isAlreadySaved = isQuerySaved(item.query);

    if (isAlreadySaved) {
      // Find and delete from Firestore
      const existing = savedQueries.find((sq) => sq.query.toLowerCase().trim() === item.query.toLowerCase().trim());
      if (existing) {
        try {
          await dbService.deleteAiQuery(existing.id);
          setSavedQueries((prev) => prev.filter((sq) => sq.id !== existing.id));
          // Update generated state
          setGeneratedQueries((prev) =>
            prev.map((q) => (q.id === item.id ? { ...q, isSaved: false } : q))
          );
          showNotification("Removed query from saved library.");
        } catch (err) {
          console.error("Error removing query:", err);
          showNotification("Failed to remove query.", "error");
        }
      }
    } else {
      // Save to Firestore
      try {
        const newItem: AiQueryItem = {
          ...item,
          websiteId: activeWebsite.id,
          userId: user?.uid || "anonymous",
          isSaved: true,
          updatedAt: new Date().toISOString(),
        };
        await dbService.saveAiQuery(newItem);
        setSavedQueries((prev) => [newItem, ...prev]);
        setGeneratedQueries((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, isSaved: true } : q))
        );
        showNotification("Saved query to Firestore database!");
      } catch (err) {
        console.error("Error saving query:", err);
        showNotification("Failed to save query to Firestore.", "error");
      }
    }
  };

  // Handle Bulk Save All Generated Queries
  const handleBulkSaveGenerated = async () => {
    if (!activeWebsite) {
      showNotification("Please select or add a website project first", "error");
      return;
    }
    if (generatedQueries.length === 0) return;

    try {
      const unsavedItems = generatedQueries.filter((gq) => !isQuerySaved(gq.query));
      if (unsavedItems.length === 0) {
        showNotification("All generated queries are already saved!");
        return;
      }

      const itemsToSave = unsavedItems.map((item) => ({
        ...item,
        websiteId: activeWebsite.id,
        userId: user?.uid || "anonymous",
        isSaved: true,
        updatedAt: new Date().toISOString(),
      }));

      await dbService.bulkSaveAiQueries(itemsToSave);
      setSavedQueries((prev) => [...itemsToSave, ...prev]);
      setGeneratedQueries((prev) => prev.map((q) => ({ ...q, isSaved: true })));
      showNotification(`Saved ${itemsToSave.length} queries to Firestore!`);
    } catch (err) {
      console.error("Bulk save error:", err);
      showNotification("Failed to save queries in bulk.", "error");
    }
  };

  // Handle Monitoring Toggle
  const handleMonitoringToggle = async (item: AiQueryItem) => {
    if (!activeWebsite) {
      showNotification("Please select a website project first", "error");
      return;
    }

    const nextState = !item.isMonitored;

    // Update local generated queries
    setGeneratedQueries((prev) =>
      prev.map((q) => (q.id === item.id ? { ...q, isMonitored: nextState } : q))
    );

    // If item is in saved queries, update Firestore
    const existing = savedQueries.find((sq) => sq.id === item.id || sq.query === item.query);
    if (existing) {
      try {
        await dbService.toggleQueryMonitoring(existing.id, nextState);
        setSavedQueries((prev) =>
          prev.map((sq) => (sq.id === existing.id ? { ...sq, isMonitored: nextState } : sq))
        );
        if (nextState) {
          await dbService.saveMonitoringQuery({
            id: "mon_q_" + existing.id,
            websiteId: activeWebsite.id,
            userId: user?.uid || "anonymous",
            query: existing.query,
            platforms: ["ChatGPT", "Gemini", "Perplexity", "Google AI search features"],
            targetBrandName: activeWebsite.name,
            targetDomain: activeWebsite.domain || activeWebsite.url,
            competitorNames: [],
            frequency: "weekly",
            status: "active",
            tags: [existing.category.toLowerCase()],
            createdAt: new Date().toISOString(),
          });
        }
      } catch (err) {
        console.error("Failed to update monitoring status in Firestore:", err);
      }
    } else if (nextState) {
      // Auto-save to Firestore when monitoring is enabled
      try {
        const newItem: AiQueryItem = {
          ...item,
          websiteId: activeWebsite.id,
          userId: user?.uid || "anonymous",
          isSaved: true,
          isMonitored: true,
          monitoringFrequency: "weekly",
          monitoredEngines: ["Google AI", "Perplexity", "ChatGPT"],
          updatedAt: new Date().toISOString(),
        };
        await dbService.saveAiQuery(newItem);
        setSavedQueries((prev) => [newItem, ...prev]);

        // Also add to AI Visibility Monitoring collection
        await dbService.saveMonitoringQuery({
          id: "mon_q_" + newItem.id,
          websiteId: activeWebsite.id,
          userId: user?.uid || "anonymous",
          query: newItem.query,
          platforms: ["ChatGPT", "Gemini", "Perplexity", "Google AI search features"],
          targetBrandName: activeWebsite.name,
          targetDomain: activeWebsite.domain || activeWebsite.url,
          competitorNames: [],
          frequency: "weekly",
          status: "active",
          tags: [newItem.category.toLowerCase()],
          createdAt: new Date().toISOString(),
        });
      } catch (err) {
        console.error("Error saving monitored query:", err);
      }
    }

    showNotification(
      nextState
        ? `Added "${item.query.substring(0, 30)}..." to AI Monitoring Watchlist`
        : `Removed from AI Monitoring Watchlist`
    );
  };

  // Handle Edit Query
  const handleEditClick = (item: AiQueryItem) => {
    setEditModalItem(item);
    setIsEditModalOpen(true);
  };

  const handleSaveEdits = async (updated: AiQueryItem) => {
    // Update generated queries list if present
    setGeneratedQueries((prev) =>
      prev.map((q) => (q.id === updated.id ? updated : q))
    );

    // Update saved queries list and Firestore if saved
    const isSaved = savedQueries.some((sq) => sq.id === updated.id);
    if (isSaved) {
      try {
        await dbService.updateAiQuery(updated.id, updated);
        setSavedQueries((prev) =>
          prev.map((sq) => (sq.id === updated.id ? updated : sq))
        );
        showNotification("Updated query details in Firestore!");
      } catch (err) {
        console.error("Failed to update query in Firestore:", err);
        showNotification("Failed to save edits to Firestore.", "error");
      }
    } else {
      showNotification("Updated query details for current session.");
    }
  };

  // Handle Delete Query
  const handleDeleteQuery = async (item: AiQueryItem) => {
    // Remove from generated list
    setGeneratedQueries((prev) => prev.filter((q) => q.id !== item.id));

    // Remove from Firestore if saved
    const existing = savedQueries.find((sq) => sq.id === item.id || sq.query === item.query);
    if (existing) {
      try {
        await dbService.deleteAiQuery(existing.id);
        setSavedQueries((prev) => prev.filter((sq) => sq.id !== existing.id));
        showNotification("Deleted query from Firestore.");
      } catch (err) {
        console.error("Error deleting from Firestore:", err);
      }
    } else {
      showNotification("Removed query from session.");
    }
  };

  // Bulk operations from SavedQueriesManager
  const handleBulkDeleteSaved = async (ids: string[]) => {
    try {
      const promises = ids.map((id) => dbService.deleteAiQuery(id));
      await Promise.all(promises);
      setSavedQueries((prev) => prev.filter((sq) => !ids.includes(sq.id)));
      showNotification(`Deleted ${ids.length} queries from Firestore.`);
    } catch (err) {
      console.error("Bulk delete error:", err);
      showNotification("Failed to delete selected queries.", "error");
    }
  };

  const handleBulkMonitoringToggle = async (ids: string[], isMonitored: boolean) => {
    try {
      const promises = ids.map((id) => dbService.toggleQueryMonitoring(id, isMonitored));
      await Promise.all(promises);
      setSavedQueries((prev) =>
        prev.map((sq) => (ids.includes(sq.id) ? { ...sq, isMonitored } : sq))
      );
      showNotification(
        isMonitored
          ? `Added ${ids.length} queries to AI Monitoring.`
          : `Removed ${ids.length} queries from AI Monitoring.`
      );
    } catch (err) {
      console.error("Bulk monitoring update error:", err);
      showNotification("Failed to update monitoring status.", "error");
    }
  };

  // Shortcut to draft content in Content Studio
  const handleNavigateToContentStudio = (queryText: string, category: QueryCategory) => {
    // Save query intention into localStorage temporary buffer for ContentStudioPage to grab
    try {
      localStorage.setItem(
        "spark_content_studio_seed",
        JSON.stringify({
          topic: queryText,
          business: activeWebsite?.name || "",
          industry: activeWebsite?.industry || "",
          location: activeWebsite?.targetRegions?.[0] || "",
          contentType: category === "local" ? "location_page" : category === "comparison" ? "comparison_article" : "blog",
        })
      );
    } catch (e) {
      console.error(e);
    }
    onNavigate("content-studio");
  };

  const handleCopyAllGenerated = () => {
    if (generatedQueries.length === 0) return;
    const text = generatedQueries.map((q) => `• [${q.category.toUpperCase()}] ${q.query}`).join("\n");
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  // Filtered generated queries
  const filteredGeneratedQueries = generatedQueries.filter((q) => {
    if (activeCategoryFilter === "all") return true;
    return q.category === activeCategoryFilter;
  });

  const monitoredQueriesList = savedQueries.filter((q) => q.isMonitored);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-5 right-5 z-50 px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 border transition-all ${
            notification.type === "success"
              ? "bg-emerald-950/90 text-emerald-200 border-emerald-500/30"
              : "bg-rose-950/90 text-rose-200 border-rose-500/30"
          }`}
        >
          {notification.type === "success" ? (
            <Check className="w-4 h-4 text-emerald-400" />
          ) : (
            <Info className="w-4 h-4 text-rose-400" />
          )}
          {notification.message}
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              AI Query Generator
            </h1>
            <Badge variant="primary" size="sm">
              <Sparkles className="w-3 h-3 mr-1 text-indigo-400" /> Powered by Gemini
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Generate realistic, high-intent AI prompts and search queries across Informational, Commercial, Local, Comparison, and Transactional categories.
          </p>
        </div>

        {/* Global Quick Stats */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs">
            <span className="text-slate-400">Generated:</span>{" "}
            <strong className="text-white">{generatedQueries.length}</strong>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs">
            <span className="text-slate-400">Saved in DB:</span>{" "}
            <strong className="text-indigo-300">{savedQueries.length}</strong>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-emerald-500/20 text-xs">
            <span className="text-slate-400">In AI Monitoring:</span>{" "}
            <strong className="text-emerald-400">{monitoredQueriesList.length}</strong>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <button
          type="button"
          id="tab-btn-generator"
          onClick={() => setActiveTab("generator")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "generator"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Generator & Results</span>
          {generatedQueries.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-white">
              {generatedQueries.length}
            </span>
          )}
        </button>

        <button
          type="button"
          id="tab-btn-saved"
          onClick={() => setActiveTab("saved")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "saved"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved Queries (Firestore)</span>
          <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/10 text-slate-300">
            {savedQueries.length}
          </span>
        </button>

        <button
          type="button"
          id="tab-btn-monitoring"
          onClick={() => setActiveTab("monitoring")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "monitoring"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
          }`}
        >
          <Activity className="w-4 h-4 text-emerald-400" />
          <span>AI Visibility Watchlist</span>
          {monitoredQueriesList.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300">
              {monitoredQueriesList.length}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: Generator & Live Results */}
      {activeTab === "generator" && (
        <div className="space-y-6">
          {/* Generator Input Card */}
          <QueryGeneratorForm
            activeWebsite={activeWebsite}
            onGenerate={handleGenerateQueries}
            isLoading={isGenerating}
          />

          {/* Results Section */}
          {generatedQueries.length > 0 && (
            <div className="space-y-4">
              {/* Category Filter & Bulk Toolbar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/80 border border-white/10">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-300 mr-1 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-400" /> Filter:
                  </span>

                  {[
                    { id: "all", label: "All Categories", count: generatedQueries.length },
                    { id: "informational", label: "Informational", count: generatedQueries.filter(q => q.category === "informational").length },
                    { id: "commercial", label: "Commercial", count: generatedQueries.filter(q => q.category === "commercial").length },
                    { id: "local", label: "Local", count: generatedQueries.filter(q => q.category === "local").length },
                    { id: "comparison", label: "Comparison", count: generatedQueries.filter(q => q.category === "comparison").length },
                    { id: "transactional", label: "Transactional", count: generatedQueries.filter(q => q.category === "transactional").length },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      id={`gen-filter-${cat.id}`}
                      onClick={() => setActiveCategoryFilter(cat.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                        activeCategoryFilter === cat.id
                          ? "bg-indigo-600 border-indigo-500 text-white shadow-sm"
                          : "bg-white/5 border-white/10 text-slate-300 hover:text-white"
                      }`}
                    >
                      {cat.label} ({cat.count})
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleCopyAllGenerated}
                    className="text-xs text-slate-300 py-1 px-2.5 h-8"
                    icon={copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  >
                    {copiedAll ? "Copied All!" : "Copy All"}
                  </Button>

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleBulkSaveGenerated}
                    className="text-xs py-1 px-3 h-8 border-indigo-500/30 text-indigo-300"
                    icon={<Bookmark className="w-3.5 h-3.5 text-indigo-400" />}
                  >
                    Save All to Firestore
                  </Button>
                </div>
              </div>

              {/* AI Strategic Optimization Advice */}
              {aiOptimizationTips.length > 0 && (
                <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/20 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>AI Engine Visibility Recommendations for this Query Cluster</span>
                  </div>
                  <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs text-slate-300">
                    {aiOptimizationTips.map((tip, idx) => (
                      <li key={idx} className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-start gap-2">
                        <span className="text-indigo-400 font-bold">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Generated Query Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredGeneratedQueries.map((queryItem) => (
                  <QueryCard
                    key={queryItem.id}
                    queryItem={queryItem}
                    isSavedInDb={isQuerySaved(queryItem.query)}
                    onSaveToggle={handleSaveToggle}
                    onMonitoringToggle={handleMonitoringToggle}
                    onEdit={handleEditClick}
                    onDelete={handleDeleteQuery}
                    onNavigateToContentStudio={handleNavigateToContentStudio}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Saved Queries in Firestore */}
      {activeTab === "saved" && (
        <SavedQueriesManager
          savedQueries={savedQueries}
          isLoading={isLoadingSaved}
          onSaveToggle={handleSaveToggle}
          onMonitoringToggle={handleMonitoringToggle}
          onEdit={handleEditClick}
          onDelete={handleDeleteQuery}
          onBulkDelete={handleBulkDeleteSaved}
          onBulkMonitoringToggle={handleBulkMonitoringToggle}
          onNavigateToContentStudio={handleNavigateToContentStudio}
        />
      )}

      {/* TAB 3: AI Monitoring Watchlist */}
      {activeTab === "monitoring" && (
        <QueryMonitoringView
          monitoredQueries={monitoredQueriesList}
          onMonitoringToggle={handleMonitoringToggle}
          onEdit={handleEditClick}
          onDelete={handleDeleteQuery}
          onNavigateToContentStudio={handleNavigateToContentStudio}
        />
      )}

      {/* Edit Query Modal */}
      <EditQueryModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        queryItem={editModalItem}
        onSave={handleSaveEdits}
      />
    </div>
  );
}
