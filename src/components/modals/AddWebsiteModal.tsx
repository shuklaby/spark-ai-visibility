import React, { useState } from "react";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Globe, Tag, Layers, MapPin, Sparkles } from "lucide-react";
import { useWebsites } from "../../context/WebsiteContext";

interface AddWebsiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialUrl?: string;
  onCreated?: (websiteId: string) => void;
}

export function AddWebsiteModal({
  isOpen,
  onClose,
  initialUrl = "",
  onCreated,
}: AddWebsiteModalProps) {
  const { createWebsite } = useWebsites();
  const [name, setName] = useState("");
  const [url, setUrl] = useState(initialUrl);
  const [industry, setIndustry] = useState("SaaS / Technology");
  const [keywords, setKeywords] = useState("");
  const [regions, setRegions] = useState("United States, Global");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Sync initialUrl when modal opens
  React.useEffect(() => {
    if (initialUrl && !url) {
      setUrl(initialUrl);
    }
  }, [initialUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError("Please enter a valid website URL");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const targetKeywords = keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
      const targetRegions = regions
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean);

      const created = await createWebsite({
        name: name.trim(),
        url: url.trim(),
        industry,
        targetKeywords,
        targetRegions,
      });

      onClose();
      // Reset
      setName("");
      setUrl("");
      setKeywords("");
      if (onCreated) {
        onCreated(created.id);
      }
    } catch (err: any) {
      setError(err.message || "Failed to create website project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      id="add-website-modal"
      isOpen={isOpen}
      onClose={onClose}
      title="Add Website to Spark AI"
      description="Connect a new website property to monitor AI search engine visibility, AEO citations, and GEO presence."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-300 text-xs">
            {error}
          </div>
        )}

        <Input
          id="website-url-input"
          label="Website URL *"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) setError("");
          }}
          icon={<Globe className="w-4 h-4" />}
          required
        />

        <Input
          id="website-name-input"
          label="Project / Brand Name (Optional)"
          placeholder="Acme Technologies"
          value={name}
          onChange={(e) => setName(e.target.value)}
          icon={<Layers className="w-4 h-4" />}
          helperText="Leave empty to auto-derive from domain name"
        />

        <div className="space-y-1.5">
          <label htmlFor="website-industry-select" className="block text-xs font-medium text-slate-300">
            Industry / Category
          </label>
          <select
            id="website-industry-select"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="w-full rounded-lg bg-slate-900 border border-slate-700/80 text-slate-100 text-sm p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="SaaS / Technology">SaaS / Technology</option>
            <option value="E-Commerce & Retail">E-Commerce & Retail</option>
            <option value="Healthcare & Wellness">Healthcare & Wellness</option>
            <option value="Finance & Fintech">Finance & Fintech</option>
            <option value="Professional Services">Professional Services</option>
            <option value="Media & Publishing">Media & Publishing</option>
            <option value="Education & EdTech">Education & EdTech</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <Input
          id="target-keywords-input"
          label="Target Priority Keywords"
          placeholder="ai visibility, aeo optimization, generative search"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          icon={<Tag className="w-4 h-4" />}
          helperText="Comma-separated keywords to monitor in ChatGPT, Perplexity & AI Overviews"
        />

        <Input
          id="target-regions-input"
          label="Target GEO Regions"
          placeholder="United States, United Kingdom, Global"
          value={regions}
          onChange={(e) => setRegions(e.target.value)}
          icon={<MapPin className="w-4 h-4" />}
          helperText="Geographic areas where AI search overviews should be analyzed"
        />

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <Button
            id="cancel-add-site-btn"
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            id="submit-add-site-btn"
            type="submit"
            variant="glow"
            loading={loading}
            icon={<Sparkles className="w-4 h-4" />}
          >
            Create & Connect Website
          </Button>
        </div>
      </form>
    </Modal>
  );
}
