import React, { useState } from "react";
import { DashboardPage, Website } from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import {
  Globe,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  SearchCheck,
  Zap,
  Tag,
  MapPin,
  Calendar,
  Layers,
  Search,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { ScoreGauge } from "../../components/ui/ScoreGauge";
import { AddWebsiteModal } from "../../components/modals/AddWebsiteModal";
import { EditWebsiteModal } from "../../components/modals/EditWebsiteModal";
import { DeleteWebsiteModal } from "../../components/modals/DeleteWebsiteModal";
import { AuditProgressModal } from "../../components/modals/AuditProgressModal";

export function MyWebsitesPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { websites, activeWebsiteId, setActiveWebsiteId, runAudit, loading } = useWebsites();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingSite, setEditingSite] = useState<Website | null>(null);
  const [deletingSite, setDeletingSite] = useState<Website | null>(null);
  const [auditingSite, setAuditingSite] = useState<Website | null>(null);

  const filteredWebsites = websites.filter(
    (w) =>
      w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (w.industry && w.industry.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleOpenDashboard = (siteId: string) => {
    setActiveWebsiteId(siteId);
    onNavigate("overview");
  };

  const handleRunAuditForSite = async (site: Website) => {
    setActiveWebsiteId(site.id);
    setAuditingSite(site);
    try {
      await runAudit(site.id, site.url);
      onNavigate("audit");
    } catch (e) {
      console.error("[MyWebsitesPage] Audit execution error:", e);
    } finally {
      setAuditingSite(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            My Websites & Properties
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage, configure, and monitor your portfolio of optimized domains in Firestore.
          </p>
        </div>

        <Button
          id="mywebsites-add-btn"
          variant="glow"
          size="md"
          onClick={() => setIsAddOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          Add Website
        </Button>
      </div>

      {/* Search & Stats Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="websites-search-input"
            type="text"
            placeholder="Search websites or domains..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-3 w-full sm:w-auto justify-end">
          <span>Total: <strong className="text-white">{websites.length}</strong></span>
          <span>•</span>
          <span>Active: <strong className="text-emerald-400">{websites.filter((w) => w.status === "active").length}</strong></span>
        </div>
      </div>

      {/* Websites List / Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading websites from Firestore...</div>
      ) : filteredWebsites.length === 0 ? (
        <Card className="text-center py-16 px-4 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto">
            <Globe className="w-6 h-6" />
          </div>
          <div className="max-w-sm mx-auto space-y-1">
            <h3 className="text-base font-bold text-white">No Websites Found</h3>
            <p className="text-xs text-slate-400">
              {searchTerm ? "No websites match your search query." : "Add your first website to start monitoring AEO and GEO visibility."}
            </p>
          </div>
          <Button
            variant="glow"
            size="md"
            onClick={() => setIsAddOpen(true)}
            icon={<Plus className="w-4 h-4" />}
          >
            Add New Website
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredWebsites.map((site) => {
            const isActive = site.id === activeWebsiteId;
            return (
              <Card
                key={site.id}
                glow={isActive}
                className={`flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 p-5 ${
                  isActive ? "border-indigo-500/40 bg-slate-900/95" : ""
                }`}
              >
                {/* Left info */}
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-white truncate">{site.name}</h3>
                        {isActive && <Badge variant="primary">Active</Badge>}
                        <Badge variant={site.status === "active" ? "success" : "warning"}>
                          {site.status.toUpperCase()}
                        </Badge>
                      </div>
                      <a
                        href={site.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-slate-400 hover:text-indigo-300 flex items-center gap-1 mt-0.5 truncate"
                      >
                        {site.url} <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </div>
                  </div>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-slate-400" />
                      {site.industry || "General"}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Added {new Date(site.createdAt).toLocaleDateString()}
                    </span>
                    {site.targetKeywords && site.targetKeywords.length > 0 && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5 text-slate-400" />
                          {site.targetKeywords.length} Keywords
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Center score pills */}
                <div className="flex items-center gap-4 bg-slate-950/70 p-3 rounded-xl border border-slate-800 shrink-0">
                  <div className="text-center px-2">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Overall</p>
                    <p className="text-base font-bold text-indigo-400 mt-0.5">
                      {site.overallScore ? `${site.overallScore}` : "—"}
                    </p>
                  </div>
                  <div className="w-px h-8 bg-slate-800" />
                  <div className="text-center px-2">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">AEO</p>
                    <p className="text-base font-bold text-cyan-400 mt-0.5">
                      {site.aeoScore ? `${site.aeoScore}` : "—"}
                    </p>
                  </div>
                  <div className="w-px h-8 bg-slate-800" />
                  <div className="text-center px-2">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">GEO</p>
                    <p className="text-base font-bold text-emerald-400 mt-0.5">
                      {site.geoScore ? `${site.geoScore}` : "—"}
                    </p>
                  </div>
                </div>

                {/* Right action buttons */}
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800">
                  <Button
                    id={`open-dashboard-${site.id}`}
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenDashboard(site.id)}
                    icon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Open Dashboard
                  </Button>

                  <Button
                    id={`run-audit-${site.id}`}
                    variant="secondary"
                    size="sm"
                    onClick={() => handleRunAuditForSite(site)}
                    icon={<Zap className="w-3.5 h-3.5 text-yellow-300" />}
                  >
                    Run Audit
                  </Button>

                  <button
                    id={`edit-site-${site.id}`}
                    onClick={() => setEditingSite(site)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    title="Edit website details"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    id={`delete-site-${site.id}`}
                    onClick={() => setDeletingSite(site)}
                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    title="Delete website"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <AddWebsiteModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onCreated={(id) => {
          setActiveWebsiteId(id);
          onNavigate("audit");
        }}
      />

      <EditWebsiteModal
        isOpen={!!editingSite}
        onClose={() => setEditingSite(null)}
        website={editingSite}
      />

      <DeleteWebsiteModal
        isOpen={!!deletingSite}
        onClose={() => setDeletingSite(null)}
        website={deletingSite}
      />

      <AuditProgressModal
        isOpen={!!auditingSite}
        onClose={() => setAuditingSite(null)}
        websiteDomain={auditingSite?.domain || "website"}
      />
    </div>
  );
}
