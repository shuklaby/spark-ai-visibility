import React, { useState } from "react";
import { PublicPage } from "../../types";
import { ChevronDown, HelpCircle, ArrowRight } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

export function FaqPage({ onNavigate }: { onNavigate: (page: PublicPage) => void }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: "What is AEO (Answer Engine Optimization)?",
      a: "Answer Engine Optimization (AEO) is the discipline of structuring and authoring website content so that AI engines like Perplexity, ChatGPT Search, Claude, and Apple Intelligence can easily extract direct, high-confidence answers and cite your website as the authoritative source.",
    },
    {
      q: "How does GEO (Generative Engine Optimization) differ from traditional SEO?",
      a: "While traditional SEO focuses on winning keyword rankings on 10-blue-link Search Engine Results Pages (SERPs), GEO focuses on being included, synthesized, and cited within AI-generated summary snapshots like Google AI Overviews and Microsoft Copilot.",
    },
    {
      q: "Why does Schema / JSON-LD matter for AI Search?",
      a: "Generative AI engines rely heavily on knowledge graphs. Structured data (Organization, FAQPage, Article, TechArticle, Product) provides deterministic, unambiguous facts that LLMs can ingest with near-zero hallucination risk, boosting citation frequency.",
    },
    {
      q: "Does Spark AI Visibility run real AI audits?",
      a: "Yes! Spark AI Visibility is powered by Google's Gemini 2.5 Flash API on a secure server-side infrastructure. When you request an audit or generate optimization snippets, real generative models evaluate your site against semantic criteria without exposing keys to the client.",
    },
    {
      q: "Will AI bot crawlers slow down my website?",
      a: "No. Spark AI's audits and standard LLM crawlers (GPTBot, PerplexityBot) utilize lightweight asynchronous HTTP queries and respect standard robots.txt crawl-delay and caching rules.",
    },
    {
      q: "Can I connect multiple websites and clients?",
      a: "Yes. Our Growth and Enterprise plans allow you to add and manage multiple website projects with custom target keywords, regional GEO settings, and automated periodic reports.",
    },
  ];

  return (
    <div className="py-16 space-y-16">
      <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
        <Badge variant="cyan">Answers to Common Questions</Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Frequently Asked Questions
        </h1>
        <p className="text-slate-300 text-sm max-w-xl mx-auto">
          Understand how AEO, GEO, and modern AI search optimization will transform your digital visibility.
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden transition-colors"
            >
              <button
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full flex items-center justify-between p-5 text-left text-sm font-semibold text-white hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-indigo-400 shrink-0 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/60">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Help box */}
      <div className="max-w-xl mx-auto px-4 text-center space-y-4">
        <p className="text-xs text-slate-400">Still have questions about your site's AI Visibility?</p>
        <Button
          variant="secondary"
          size="md"
          onClick={() => onNavigate("register")}
          icon={<ArrowRight className="w-4 h-4" />}
        >
          Create Free Account & Run Audit
        </Button>
      </div>
    </div>
  );
}
