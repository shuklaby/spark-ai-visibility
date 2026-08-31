import React, { useEffect, useState } from "react";
import { Modal } from "../ui/Modal";
import { Sparkles, CheckCircle2, Loader2, Bot, Globe, ShieldCheck } from "lucide-react";

interface AuditProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  websiteDomain: string;
}

export function AuditProgressModal({
  isOpen,
  onClose,
  websiteDomain,
}: AuditProgressModalProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { title: "Crawling HTML & Semantic Graph", desc: "Analyzing DOM hierarchy, meta tags, and structured JSON-LD schemas" },
    { title: "Evaluating AEO Answer Quality", desc: "Simulating Perplexity and ChatGPT direct answer extraction" },
    { title: "Analyzing GEO Regional Visibility", desc: "Benchmarking Google AI Overviews and Copilot generative snippets" },
    { title: "Synthesizing AI Visibility Index", desc: "Generating actionable entity recommendations via Gemini" },
  ];

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(0);
      return;
    }

    const t1 = setTimeout(() => setCurrentStep(1), 1200);
    const t2 = setTimeout(() => setCurrentStep(2), 2600);
    const t3 = setTimeout(() => setCurrentStep(3), 4200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isOpen]);

  return (
    <Modal
      id="audit-progress-modal"
      isOpen={isOpen}
      onClose={() => {}}
      title="Executing Live AI Visibility Audit"
      description={`Deep-scanning ${websiteDomain} across search and generative AI engines...`}
      maxWidth="sm"
    >
      <div className="space-y-6 py-2">
        <div className="flex items-center justify-center p-6 bg-slate-950/60 rounded-2xl border border-slate-800 relative overflow-hidden">
          <div className="absolute inset-0 bg-radial from-indigo-500/10 via-transparent to-transparent animate-pulse" />
          <div className="relative flex flex-col items-center gap-3 text-center">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-7 h-7 animate-spin" style={{ animationDuration: "6s" }} />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Gemini 2.5 Flash Engine Active</p>
              <p className="text-xs text-slate-400">Evaluating multi-vector semantic authority</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {steps.map((s, idx) => {
            const isDone = currentStep > idx;
            const isCurrent = currentStep === idx;
            return (
              <div
                key={idx}
                className={`flex items-start gap-3 p-2.5 rounded-lg border transition-all ${
                  isCurrent
                    ? "bg-indigo-950/30 border-indigo-500/30 text-white"
                    : isDone
                    ? "bg-slate-900/40 border-slate-800/80 text-slate-300"
                    : "opacity-40 border-transparent text-slate-500"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : isCurrent ? (
                    <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-700" />
                  )}
                </div>
                <div className="text-xs">
                  <p className="font-medium text-slate-200">{s.title}</p>
                  <p className="text-slate-400 text-[11px] mt-0.5">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
