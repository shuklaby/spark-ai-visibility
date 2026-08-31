import React from "react";
import { ContentStudioType } from "../../types";
import {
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
} from "lucide-react";

interface ContentTypeSelectorProps {
  selectedType: ContentStudioType;
  onSelect: (type: ContentStudioType) => void;
}

interface TypeItem {
  id: ContentStudioType;
  label: string;
  category: "Articles & Longform" | "Pages & Services" | "Metadata & Local";
  description: string;
  icon: React.ReactNode;
  tag: string;
}

const CONTENT_TYPES: TypeItem[] = [
  {
    id: "blog",
    label: "Blog",
    category: "Articles & Longform",
    description: "In-depth, inverted-pyramid article with expert takeaways and citation density",
    icon: <FileText className="w-4 h-4 text-cyan-400" />,
    tag: "AEO / Search",
  },
  {
    id: "faq",
    label: "FAQ Hub",
    category: "Articles & Longform",
    description: "Direct-answer conversational Q&A pairs engineered for voice and AI engines",
    icon: <HelpCircle className="w-4 h-4 text-emerald-400" />,
    tag: "High Citation",
  },
  {
    id: "service_page",
    label: "Service Page",
    category: "Pages & Services",
    description: "Commercial service landing page with value pillars, process, and deliverables",
    icon: <Briefcase className="w-4 h-4 text-blue-400" />,
    tag: "Conversion",
  },
  {
    id: "product_description",
    label: "Product Description",
    category: "Pages & Services",
    description: "Technical specs, tangible benefits, use cases, and feature breakdown",
    icon: <ShoppingBag className="w-4 h-4 text-purple-400" />,
    tag: "E-commerce",
  },
  {
    id: "howto_guide",
    label: "How-to Guide",
    category: "Articles & Longform",
    description: "Step-by-step practical manual with prerequisites, steps, and pro-tips",
    icon: <ListOrdered className="w-4 h-4 text-amber-400" />,
    tag: "HowTo Schema",
  },
  {
    id: "comparison_article",
    label: "Comparison Article",
    category: "Articles & Longform",
    description: "Objective head-to-head comparison matrix, pros/cons, and verdict",
    icon: <GitCompare className="w-4 h-4 text-rose-400" />,
    tag: "Decision Stage",
  },
  {
    id: "definition_page",
    label: "Definition Page",
    category: "Articles & Longform",
    description: "Concise 1-sentence dictionary definition, deep dive, and common misconceptions",
    icon: <BookOpen className="w-4 h-4 text-indigo-400" />,
    tag: "AI Overviews",
  },
  {
    id: "case_study",
    label: "Case Study",
    category: "Pages & Services",
    description: "Problem, strategy, execution roadmap, and verifiable metrics breakdown",
    icon: <TrendingUp className="w-4 h-4 text-teal-400" />,
    tag: "Social Proof",
  },
  {
    id: "meta_title",
    label: "Meta Title",
    category: "Metadata & Local",
    description: "High-CTR title variations (50-60 chars) with intent and keyword targeting",
    icon: <Type className="w-4 h-4 text-yellow-400" />,
    tag: "CTR Boost",
  },
  {
    id: "meta_description",
    label: "Meta Description",
    category: "Metadata & Local",
    description: "Benefit-driven search snippet variations (145-160 chars) with active CTAs",
    icon: <AlignLeft className="w-4 h-4 text-sky-400" />,
    tag: "SERP Snips",
  },
  {
    id: "location_page",
    label: "Location Page",
    category: "Metadata & Local",
    description: "Geotargeted localized entity content with NAP consistency and service coverage",
    icon: <MapPin className="w-4 h-4 text-emerald-400" />,
    tag: "Local SEO",
  },
];

export function ContentTypeSelector({ selectedType, onSelect }: ContentTypeSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
          Select Content Format (11 Supported Formats)
        </label>
        <span className="text-xs text-slate-400">
          Tailored prompt logic & schema for each type
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
        {CONTENT_TYPES.map((item) => {
          const isSelected = selectedType === item.id;
          return (
            <button
              key={item.id}
              type="button"
              id={`content-type-${item.id}`}
              onClick={() => onSelect(item.id)}
              className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between group cursor-pointer ${
                isSelected
                  ? "bg-cyan-950/40 border-cyan-500/80 shadow-lg shadow-cyan-950/50 ring-1 ring-cyan-500/50"
                  : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors ${
                      isSelected
                        ? "bg-cyan-500/20 border-cyan-500/40"
                        : "bg-slate-800 border-slate-700/60 group-hover:border-slate-600"
                    }`}
                  >
                    {item.icon}
                  </div>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                      isSelected
                        ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/30"
                        : "bg-slate-800/80 text-slate-400 border-slate-700/50"
                    }`}
                  >
                    {item.tag}
                  </span>
                </div>
                <div
                  className={`text-xs font-bold transition-colors ${
                    isSelected ? "text-cyan-200" : "text-slate-200 group-hover:text-white"
                  }`}
                >
                  {item.label}
                </div>
                <div className="text-[11px] text-slate-400 leading-tight mt-1 line-clamp-2">
                  {item.description}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
