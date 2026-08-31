import React, { useState, useMemo } from "react";
import { AiQueryItem, QueryCategory, DashboardPage } from "../../types";
import { QueryCard } from "./QueryCard";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Badge } from "../ui/Badge";
import { 
  Bookmark, 
  Activity, 
  Search, 
  Download, 
  Trash2, 
  CheckSquare, 
  Square, 
  Sparkles, 
  Layers, 
  Filter,
  Copy,
  Check,
  HelpCircle,
  ShoppingBag,
  MapPin,
  GitCompare,
  CreditCard
} from "lucide-react";

interface SavedQueriesManagerProps {
  savedQueries: AiQueryItem[];
  isLoading: boolean;
  onSaveToggle: (item: AiQueryItem) => void;
  onMonitoringToggle: (item: AiQueryItem) => void;
  onEdit: (item: AiQueryItem) => void;
  onDelete: (item: AiQueryItem) => void;
  onBulkDelete: (ids: string[]) => Promise<void>;
  onBulkMonitoringToggle: (ids: string[], isMonitored: boolean) => Promise<void>;
  onNavigateToContentStudio?: (queryText: string, category: QueryCategory) => void;
}

export function SavedQueriesManager({
  savedQueries,
  isLoading,
  onSaveToggle,
  onMonitoringToggle,
  onEdit,
  onDelete,
  onBulkDelete,
  onBulkMonitoringToggle,
  onNavigateToContentStudio,
}: SavedQueriesManagerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [filterMonitoredOnly, setFilterMonitoredOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [copiedAll, setCopiedAll] = useState(false);

  const categories: { id: string; label: string; icon?: React.ReactNode }[] = [
    { id: "all", label: "All Categories" },
    { id: "informational", label: "Informational", icon: <HelpCircle className="w-3 h-3 text-blue-400" /> },
    { id: "commercial", label: "Commercial", icon: <ShoppingBag className="w-3 h-3 text-purple-400" /> },
    { id: "local", label: "Local", icon: <MapPin className="w-3 h-3 text-emerald-400" /> },
    { id: "comparison", label: "Comparison", icon: <GitCompare className="w-3 h-3 text-amber-400" /> },
    { id: "transactional", label: "Transactional", icon: <CreditCard className="w-3 h-3 text-rose-400" /> },
  ];

  // Filtered queries
  const filteredQueries = useMemo(() => {
    return savedQueries.filter((q) => {
      // Category filter
      if (selectedCategory !== "all" && q.category !== selectedCategory) {
        return false;
      }
      // Monitored filter
      if (filterMonitoredOnly && !q.isMonitored) {
        return false;
      }
      // Text search
      if (searchQuery.trim()) {
        const term = searchQuery.toLowerCase();
        const matchesQuery = q.query.toLowerCase().includes(term);
        const matchesIntent = q.intent?.toLowerCase().includes(term);
        const matchesBusiness = q.business?.toLowerCase().includes(term);
        const matchesNotes = q.notes?.toLowerCase().includes(term);
        return matchesQuery || matchesIntent || matchesBusiness || matchesNotes;
      }
      return true;
    });
  }, [savedQueries, selectedCategory, filterMonitoredOnly, searchQuery]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredQueries.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredQueries.map((q) => q.id));
    }
  };

  const toggleSelectItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleExportCsv = () => {
    if (filteredQueries.length === 0) return;
    const headers = [
      "Query",
      "Category",
      "Intent",
      "AI Prompt Archetype",
      "AEO Citation Tip",
      "Difficulty",
      "Is Monitored",
      "Created At",
    ];
    const rows = filteredQueries.map((q) => [
      `"${q.query.replace(/"/g, '""')}"`,
      `"${q.category}"`,
      `"${(q.intent || "").replace(/"/g, '""')}"`,
      `"${(q.aiPromptStyle || "").replace(/"/g, '""')}"`,
      `"${(q.potentialAeoCitation || "").replace(/"/g, '""')}"`,
      `"${q.estimatedDifficulty || "medium"}"`,
      `"${q.isMonitored ? "Yes" : "No"}"`,
      `"${q.createdAt}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `saved-ai-queries-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyAllQueries = () => {
    if (filteredQueries.length === 0) return;
    const textList = filteredQueries.map((q) => `• [${q.category.toUpperCase()}] ${q.query}`).join("\n");
    navigator.clipboard.writeText(textList);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/80 border border-white/10">
        <div className="flex-1 min-w-[240px]">
          <Input
            id="search-saved-queries"
            placeholder="Search saved queries, intent, or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={<Search className="w-3.5 h-3.5 text-slate-500" />}
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              id={`filter-cat-${cat.id}`}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                selectedCategory === cat.id
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-sm"
                  : "bg-white/5 border-white/10 text-slate-300 hover:text-white hover:border-white/20"
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
              {cat.id === "all" ? (
                <span className="ml-1 text-[10px] opacity-75">({savedQueries.length})</span>
              ) : (
                <span className="ml-1 text-[10px] opacity-75">
                  ({savedQueries.filter((q) => q.category === cat.id).length})
                </span>
              )}
            </button>
          ))}

          {/* Monitored Filter Toggle */}
          <button
            type="button"
            id="filter-monitored-btn"
            onClick={() => setFilterMonitoredOnly(!filterMonitoredOnly)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
              filterMonitoredOnly
                ? "bg-emerald-600/30 border-emerald-500 text-emerald-300 shadow-sm"
                : "bg-white/5 border-white/10 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity className="w-3 h-3 text-emerald-400" />
            <span>Monitored Only ({savedQueries.filter((q) => q.isMonitored).length})</span>
          </button>
        </div>
      </div>

      {/* Bulk Action Controls */}
      {savedQueries.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-2 py-1">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleSelectAll}
              className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white"
            >
              {selectedIds.length === filteredQueries.length && filteredQueries.length > 0 ? (
                <CheckSquare className="w-4 h-4 text-indigo-400" />
              ) : (
                <Square className="w-4 h-4 text-slate-500" />
              )}
              <span>
                {selectedIds.length > 0 ? `${selectedIds.length} Selected` : "Select All"}
              </span>
            </button>

            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onBulkMonitoringToggle(selectedIds, true)}
                  className="h-7 text-xs py-0 px-2.5 border-emerald-500/30 text-emerald-300"
                  icon={<Activity className="w-3 h-3 text-emerald-400" />}
                >
                  Add to AI Monitoring
                </Button>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onBulkMonitoringToggle(selectedIds, false)}
                  className="h-7 text-xs py-0 px-2.5 text-slate-300"
                >
                  Remove Monitoring
                </Button>

                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => onBulkDelete(selectedIds)}
                  className="h-7 text-xs py-0 px-2.5"
                  icon={<Trash2 className="w-3 h-3" />}
                >
                  Delete ({selectedIds.length})
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopyAllQueries}
              className="h-7 text-xs text-slate-300 hover:text-white py-0 px-2.5"
              icon={copiedAll ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            >
              {copiedAll ? "Copied List!" : "Copy Queries"}
            </Button>

            <Button
              size="sm"
              variant="secondary"
              onClick={handleExportCsv}
              className="h-7 text-xs py-0 px-2.5"
              icon={<Download className="w-3 h-3" />}
            >
              Export CSV
            </Button>
          </div>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="p-12 text-center text-slate-400">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs">Synchronizing saved queries from Firestore...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && savedQueries.length === 0 && (
        <div className="p-12 rounded-xl bg-slate-900/40 border border-dashed border-white/10 text-center space-y-3">
          <Bookmark className="w-8 h-8 text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-200">No Saved Queries in Firestore Yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Generate AI & search queries above and click "Save" on any query card to build your persistent keyword and AI visibility library.
          </p>
        </div>
      )}

      {/* Filtered Empty State */}
      {!isLoading && savedQueries.length > 0 && filteredQueries.length === 0 && (
        <div className="p-8 rounded-xl bg-slate-900/40 border border-white/10 text-center space-y-2">
          <Search className="w-6 h-6 text-slate-500 mx-auto" />
          <p className="text-xs text-slate-300">No queries matched your search or category filter.</p>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
              setFilterMonitoredOnly(false);
            }}
          >
            Clear Filters
          </Button>
        </div>
      )}

      {/* Queries Grid */}
      {!isLoading && filteredQueries.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredQueries.map((queryItem) => (
            <div key={queryItem.id} className="relative">
              {/* Checkbox overlay */}
              <button
                type="button"
                onClick={() => toggleSelectItem(queryItem.id)}
                className="absolute top-3 right-16 z-10 p-1 text-slate-500 hover:text-white"
              >
                {selectedIds.includes(queryItem.id) ? (
                  <CheckSquare className="w-4 h-4 text-indigo-400" />
                ) : (
                  <Square className="w-4 h-4 opacity-50 hover:opacity-100" />
                )}
              </button>

              <QueryCard
                queryItem={queryItem}
                isSavedInDb={true}
                onSaveToggle={onSaveToggle}
                onMonitoringToggle={onMonitoringToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                onNavigateToContentStudio={onNavigateToContentStudio}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
