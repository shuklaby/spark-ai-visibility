import React, { useState, useEffect } from "react";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Globe, Layers, Tag, MapPin } from "lucide-react";
import { useWebsites } from "../../context/WebsiteContext";
import { Website } from "../../types";

interface EditWebsiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  website: Website | null;
}

export function EditWebsiteModal({
  isOpen,
  onClose,
  website,
}: EditWebsiteModalProps) {
  const { updateWebsite } = useWebsites();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [industry, setIndustry] = useState("SaaS / Technology");
  const [keywords, setKeywords] = useState("");
  const [regions, setRegions] = useState("");
  const [status, setStatus] = useState<"active" | "paused" | "pending">("active");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (website) {
      setName(website.name || "");
      setUrl(website.url || "");
      setIndustry(website.industry || "SaaS / Technology");
      setKeywords(website.targetKeywords?.join(", ") || "");
      setRegions(website.targetRegions?.join(", ") || "United States, Global");
      setStatus(website.status || "active");
      setError("");
    }
  }, [website, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!website) return;
    if (!url.trim()) {
      setError("Website URL is required");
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

      await updateWebsite(website.id, {
        name: name.trim() || website.domain,
        url: url.trim(),
        industry,
        targetKeywords,
        targetRegions,
        status,
      });

      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to update website");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      id="edit-website-modal"
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Website Settings"
      description={`Update configuration and tracking preferences for ${website?.domain || "this website"}.`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-300 text-xs">
            {error}
          </div>
        )}

        <Input
          id="edit-website-name"
          label="Project / Website Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          icon={<Layers className="w-4 h-4" />}
          required
        />

        <Input
          id="edit-website-url"
          label="Website URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          icon={<Globe className="w-4 h-4" />}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="edit-industry-select" className="block text-xs font-medium text-slate-300">
              Industry
            </label>
            <select
              id="edit-industry-select"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-700/80 text-slate-100 text-sm p-2.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="SaaS / Technology">SaaS / Technology</option>
              <option value="E-Commerce & Retail">E-Commerce & Retail</option>
              <option value="Healthcare & Wellness">Healthcare & Wellness</option>
              <option value="Finance & Fintech">Finance & Fintech</option>
              <option value="Professional Services">Professional Services</option>
              <option value="Media & Publishing">Media & Publishing</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="edit-status-select" className="block text-xs font-medium text-slate-300">
              Tracking Status
            </label>
            <select
              id="edit-status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full rounded-lg bg-slate-900 border border-slate-700/80 text-slate-100 text-sm p-2.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="active">Active (Monitored)</option>
              <option value="paused">Paused</option>
              <option value="pending">Pending Verification</option>
            </select>
          </div>
        </div>

        <Input
          id="edit-keywords-input"
          label="Target Keywords"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          icon={<Tag className="w-4 h-4" />}
          helperText="Comma separated"
        />

        <Input
          id="edit-regions-input"
          label="Target GEO Regions"
          value={regions}
          onChange={(e) => setRegions(e.target.value)}
          icon={<MapPin className="w-4 h-4" />}
          helperText="Comma separated"
        />

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <Button
            id="cancel-edit-site-btn"
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            id="save-edit-site-btn"
            type="submit"
            variant="primary"
            loading={loading}
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
