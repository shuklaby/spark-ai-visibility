import React, { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { AlertTriangle } from "lucide-react";
import { useWebsites } from "../../context/WebsiteContext";
import { Website } from "../../types";

interface DeleteWebsiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  website: Website | null;
}

export function DeleteWebsiteModal({
  isOpen,
  onClose,
  website,
}: DeleteWebsiteModalProps) {
  const { deleteWebsite } = useWebsites();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    if (!website) return;
    setLoading(true);
    setError("");
    try {
      await deleteWebsite(website.id);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to delete website");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      id="delete-website-modal"
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Website Project"
      maxWidth="sm"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold text-rose-200">This action cannot be undone.</p>
            <p>
              Are you sure you want to delete <span className="font-bold text-white">{website?.name || website?.domain}</span>? All associated audit history, AEO benchmarks, and tracked queries will be removed.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/15 text-rose-300 rounded-lg text-xs">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            id="cancel-delete-btn"
            variant="ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            id="confirm-delete-btn"
            variant="danger"
            onClick={handleDelete}
            loading={loading}
          >
            Delete Website
          </Button>
        </div>
      </div>
    </Modal>
  );
}
