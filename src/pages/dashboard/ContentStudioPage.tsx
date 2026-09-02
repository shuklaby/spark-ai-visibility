import React, { useState, useEffect } from "react";
import { DashboardPage, ContentStudioType, ContentStudioInputs, GeneratedContentResult, SavedContentDocument } from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../lib/firebase";
import {
  Sparkles,
  Bookmark,
  PlusCircle,
  ShieldCheck,
  Zap,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Layers,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { ContentTypeSelector } from "../../components/contentStudio/ContentTypeSelector";
import { ContentInputsForm } from "../../components/contentStudio/ContentInputsForm";
import { ContentOutputViewer } from "../../components/contentStudio/ContentOutputViewer";
import { SavedContentLibrary } from "../../components/contentStudio/SavedContentLibrary";
import { InsufficientCreditsModal } from "../../components/modals/InsufficientCreditsModal";
import { RazorpayCheckoutModal } from "../../components/modals/RazorpayCheckoutModal";

const DEFAULT_INPUTS: ContentStudioInputs = {
  contentType: "blog",
  topic: "",
  business: "",
  industry: "",
  targetAudience: "",
  country: "United States",
  location: "",
  primaryKeyword: "",
  secondaryKeywords: "",
  tone: "Authoritative & Expert",
  wordCount: "800 - 1,200 words",
};

export function ContentStudioPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { activeWebsite } = useWebsites();
  const { user } = useAuth();

  const [activeView, setActiveView] = useState<"generator" | "library">("generator");
  const [inputs, setInputs] = useState<ContentStudioInputs>(DEFAULT_INPUTS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedContentResult | null>(null);

  // Firestore Library State
  const [savedItems, setSavedItems] = useState<SavedContentDocument[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [currentDocId, setCurrentDocId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals
  const [insufficientCreditsModal, setInsufficientCreditsModal] = useState(false);
  const [checkoutModal, setCheckoutModal] = useState(false);

  // Initialize defaults from activeWebsite or query seed when available
  useEffect(() => {
    // Check if there is a seeded query from AI Query Generator
    try {
      const seedStr = localStorage.getItem("spark_content_studio_seed");
      if (seedStr) {
        const seed = JSON.parse(seedStr);
        setInputs((prev) => ({
          ...prev,
          topic: seed.topic || prev.topic,
          business: seed.business || prev.business,
          industry: seed.industry || prev.industry,
          location: seed.location || prev.location,
          contentType: seed.contentType || prev.contentType,
          primaryKeyword: seed.topic || prev.primaryKeyword,
        }));
        localStorage.removeItem("spark_content_studio_seed");
      }
    } catch (e) {
      console.error("Error reading seed:", e);
    }

    if (activeWebsite) {
      setInputs((prev) => ({
        ...prev,
        business: prev.business || activeWebsite.name || "",
        industry: prev.industry || activeWebsite.industry || "",
        primaryKeyword: prev.primaryKeyword || (activeWebsite.targetKeywords?.[0] ?? ""),
        secondaryKeywords:
          prev.secondaryKeywords ||
          (activeWebsite.targetKeywords && activeWebsite.targetKeywords.length > 1
            ? activeWebsite.targetKeywords.slice(1).join(", ")
            : ""),
        location: prev.location || (activeWebsite.targetRegions?.[0] ?? ""),
      }));
      loadSavedContent();
    }
  }, [activeWebsite]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadSavedContent = async () => {
    if (!activeWebsite) return;
    setLoadingLibrary(true);
    try {
      const items = await dbService.getSavedContentDocuments(activeWebsite.id);
      setSavedItems(items);
    } catch (err) {
      console.error("Error loading saved content:", err);
    } finally {
      setLoadingLibrary(false);
    }
  };

  const handleInputChange = (field: keyof ContentStudioInputs, value: string | number) => {
    setInputs((prev) => ({
      ...prev,
      [field]: value,
    }));
    setIsSaved(false);
  };

  const handleContentTypeSelect = (type: ContentStudioType) => {
    setInputs((prev) => ({
      ...prev,
      contentType: type,
    }));
  };

  const handleGenerate = async () => {
    if (!inputs.topic.trim()) return;
    if (!user) {
      setError("Please log in to generate AI content.");
      return;
    }

    setLoading(true);
    setError(null);
    setIsSaved(false);

    try {
      // Deduct AI credits for Content Generation (3 credits)
      const creditRes = await dbService.deductCredits({
        userId: user.uid,
        operation: "Content generation",
        creditsToDeduct: 3,
        websiteId: activeWebsite?.id,
        websiteDomain: activeWebsite?.domain,
        details: `Generated ${inputs.contentType} on ${inputs.topic}`,
      });

      if (!creditRes.success) {
        setInsufficientCreditsModal(true);
        setLoading(false);
        return;
      }

      const res = await fetch("/api/ai/content-studio/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputs),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "AI Content Generation failed" }));
        throw new Error(err.error || "Failed to generate content bundle");
      }

      const data: GeneratedContentResult = await res.json();
      setResult(data);
      setCurrentDocId(null);
      showToast("Content bundle generated successfully (3 credits deducted)!");
    } catch (err: any) {
      console.error("Content Studio Generation Error:", err);
      setError(err.message || "Failed to generate content with Gemini 3.7 Flash");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = async () => {
    if (!result || !activeWebsite || !user) {
      showToast("Please log in to save content to your project library.");
      return;
    }

    setSaving(true);
    try {
      const docId = currentDocId || `content_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const savedDoc: SavedContentDocument = {
        id: docId,
        websiteId: activeWebsite.id,
        userId: user.uid,
        domain: activeWebsite.domain,
        contentType: inputs.contentType,
        title: result.title,
        inputs: { ...inputs },
        output: { ...result },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await dbService.saveContentDocument(savedDoc);
      setCurrentDocId(docId);
      setIsSaved(true);
      showToast("Saved to Firestore Project Library!");
      loadSavedContent();
    } catch (err: any) {
      console.error("Error saving content document:", err);
      showToast("Failed to save content document.");
    } finally {
      setSaving(false);
    }
  };

  const handleSelectSavedItem = (item: SavedContentDocument) => {
    setInputs(item.inputs);
    setResult(item.output);
    setCurrentDocId(item.id);
    setIsSaved(true);
    setActiveView("generator");
    showToast(`Loaded "${item.title}"`);
  };

  const handleDeleteSavedItem = async (id: string) => {
    try {
      await dbService.deleteContentDocument(id);
      setSavedItems((prev) => prev.filter((i) => i.id !== id));
      if (currentDocId === id) {
        setCurrentDocId(null);
        setIsSaved(false);
      }
      showToast("Content piece removed from library.");
    } catch (err) {
      console.error("Error deleting content piece:", err);
      showToast("Failed to delete content.");
    }
  };

  const handleStartNew = () => {
    setResult(null);
    setCurrentDocId(null);
    setIsSaved(false);
    setInputs((prev) => ({
      ...prev,
      topic: "",
      primaryKeyword: "",
      secondaryKeywords: "",
    }));
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-cyan-950 border border-cyan-500/80 text-cyan-200 px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              AI Content Studio
            </h1>
            <Badge variant="cyan" size="sm">
              <Sparkles className="w-3.5 h-3.5 mr-1" /> Gemini 3.7 Flash
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-3xl">
            Author authoritative, E-E-A-T structured content bundles engineered for modern search and generative AI answer engines.
          </p>
        </div>

        {/* View Switcher: Studio Generator vs Saved Library */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          {result && activeView === "generator" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleStartNew}
              className="text-xs border-slate-700 hover:bg-slate-800"
            >
              <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
              New Asset
            </Button>
          )}

          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveView("generator")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeView === "generator"
                  ? "bg-cyan-600 text-white shadow-md shadow-cyan-950/50"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Studio Generator</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveView("library");
                loadSavedContent();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeView === "library"
                  ? "bg-cyan-600 text-white shadow-md shadow-cyan-950/50"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Library ({savedItems.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main View Area */}
      {activeView === "library" ? (
        <SavedContentLibrary
          items={savedItems}
          onSelect={handleSelectSavedItem}
          onDelete={handleDeleteSavedItem}
          loading={loadingLibrary}
        />
      ) : (
        <div className="space-y-8">
          {/* 1. Content Format Selector */}
          <ContentTypeSelector
            selectedType={inputs.contentType}
            onSelect={handleContentTypeSelect}
          />

          {/* 2. Structured Inputs Form */}
          <ContentInputsForm
            inputs={inputs}
            onChange={handleInputChange}
            onGenerate={handleGenerate}
            loading={loading}
          />

          {/* Error Banner if any */}
          {error && (
            <div className="bg-rose-950/40 border border-rose-800 text-rose-200 p-4 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Generation Error</div>
                <div className="text-rose-300 mt-0.5">{error}</div>
              </div>
            </div>
          )}

          {/* 3. Generated Content Output Viewer */}
          {result && (
            <div id="content-output-section" className="scroll-mt-6">
              <ContentOutputViewer
                result={result}
                inputs={inputs}
                onUpdateResult={setResult}
                onSaveToLibrary={handleSaveToLibrary}
                onRegenerate={handleGenerate}
                saving={saving}
                isSaved={isSaved}
              />
            </div>
          )}
        </div>
      )}

      {/* Insufficient Credits Prompt */}
      <InsufficientCreditsModal
        isOpen={insufficientCreditsModal}
        onClose={() => setInsufficientCreditsModal(false)}
        onUpgradeClick={() => {
          setInsufficientCreditsModal(false);
          setCheckoutModal(true);
        }}
        operationName="Content generation"
        requiredCredits={3}
      />

      {/* Upgrade Checkout Modal */}
      <RazorpayCheckoutModal
        isOpen={checkoutModal}
        onClose={() => setCheckoutModal(false)}
      />
    </div>
  );
}
