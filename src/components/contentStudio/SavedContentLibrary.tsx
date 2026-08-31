import React, { useState } from "react";
import { SavedContentDocument, ContentStudioType } from "../../types";
import {
  Bookmark,
  Search,
  Trash2,
  ExternalLink,
  Download,
  Copy,
  Check,
  Calendar,
  Layers,
  FileText,
  HelpCircle,
  Briefcase,
  ShoppingBag,
  ListOrdered,
  GitCompare,
  BookOpen,
  TrendingUp,
  Type,
  AlignLeft,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

interface SavedContentLibraryProps {
  items: SavedContentDocument[];
  onSelect: (item: SavedContentDocument) => void;
  onDelete: (id: string) => void;
  loading: boolean;
}

const TYPE_ICONS: Record<ContentStudioType, React.ReactNode> = {
  blog: <FileText className="w-3.5 h-3.5 text-cyan-400" />,
  faq: <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />,
  service_page: <Briefcase className="w-3.5 h-3.5 text-blue-400" />,
  product_description: <ShoppingBag className="w-3.5 h-3.5 text-purple-400" />,
  howto_guide: <ListOrdered className="w-3.5 h-3.5 text-amber-400" />,
  comparison_article: <GitCompare className="w-3.5 h-3.5 text-rose-400" />,
  definition_page: <BookOpen className="w-3.5 h-3.5 text-indigo-400" />,
  case_study: <TrendingUp className="w-3.5 h-3.5 text-teal-400" />,
  meta_title: <Type className="w-3.5 h-3.5 text-yellow-400" />,
  meta_description: <AlignLeft className="w-3.5 h-3.5 text-sky-400" />,
  location_page: <MapPin className="w-3.5 h-3.5 text-emerald-400" />,
};

export function SavedContentLibrary({
  items,
  onSelect,
  onDelete,
  loading,
}: SavedContentLibraryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.inputs.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.inputs.primaryKeyword.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = selectedFilter === "all" || item.contentType === selectedFilter;

    return matchesSearch && matchesType;
  });

  const handleCopyMarkdown = (item: SavedContentDocument, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.output.content);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (item: SavedContentDocument, e: React.MouseEvent) => {
    e.stopPropagation();
    const filename = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    const blob = new Blob([item.output.content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-cyan-400" />
            Saved Content Library
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {items.length} content piece{items.length === 1 ? "" : "s"} stored in Firestore for this website
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved content..."
              className="bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 outline-none w-48 sm:w-56"
            />
          </div>

          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 outline-none cursor-pointer"
          >
            <option value="all">All Types</option>
            <option value="blog">Blog</option>
            <option value="faq">FAQ</option>
            <option value="service_page">Service Page</option>
            <option value="product_description">Product Description</option>
            <option value="howto_guide">How-to Guide</option>
            <option value="comparison_article">Comparison</option>
            <option value="definition_page">Definition</option>
            <option value="case_study">Case Study</option>
            <option value="meta_title">Meta Title</option>
            <option value="meta_description">Meta Description</option>
            <option value="location_page">Location Page</option>
          </select>
        </div>
      </div>

      {/* Content List */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading library...</div>
      ) : filteredItems.length === 0 ? (
        <div className="py-12 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
            <Bookmark className="w-5 h-5" />
          </div>
          <div className="text-sm font-semibold text-slate-300">
            {items.length === 0 ? "No saved content yet" : "No matching content found"}
          </div>
          <div className="text-xs text-slate-500 max-w-sm mx-auto">
            {items.length === 0
              ? "Generate your first content piece and click 'Save to Project Library' to build your topical repository."
              : "Try adjusting your search query or content type filter."}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelect(item)}
              className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/60 transition-all text-left flex flex-col justify-between group cursor-pointer shadow-md hover:shadow-cyan-950/30"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-mono font-medium text-cyan-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {TYPE_ICONS[item.contentType]}
                    {item.contentType.replace("_", " ").toUpperCase()}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {item.title}
                </h4>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {item.output.metaDescription || item.inputs.topic}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-850 flex items-center justify-between">
                <div className="text-[11px] text-slate-400 font-mono">
                  {item.inputs.primaryKeyword ? `Keyword: ${item.inputs.primaryKeyword}` : ""}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    title="Copy Markdown"
                    onClick={(e) => handleCopyMarkdown(item, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-900 transition-colors cursor-pointer"
                  >
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    type="button"
                    title="Download"
                    onClick={(e) => handleDownload(item, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-300 hover:bg-slate-900 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    title="Delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm("Are you sure you want to delete this saved content?")) {
                        onDelete(item.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/20 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center text-xs text-cyan-400 font-semibold ml-1 group-hover:translate-x-0.5 transition-transform">
                    <span>Open</span>
                    <ArrowRight className="w-3 h-3 ml-0.5" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
