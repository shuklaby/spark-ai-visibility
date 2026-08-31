import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { dbService } from "../lib/firebase";
import { Website, AuditResult } from "../types";

interface WebsiteContextType {
  websites: Website[];
  activeWebsite: Website | null;
  activeWebsiteId: string | null;
  loading: boolean;
  audits: AuditResult[];
  auditsLoading: boolean;
  setActiveWebsiteId: (id: string | null) => void;
  createWebsite: (data: { name: string; url: string; industry?: string; targetKeywords?: string[]; targetRegions?: string[] }) => Promise<Website>;
  updateWebsite: (id: string, data: Partial<Website>) => Promise<void>;
  deleteWebsite: (id: string) => Promise<void>;
  runAudit: (websiteId: string) => Promise<AuditResult>;
  refreshAudits: () => Promise<void>;
}

const WebsiteContext = createContext<WebsiteContextType | undefined>(undefined);

export function WebsiteProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [websites, setWebsites] = useState<Website[]>([]);
  const [activeWebsiteId, setActiveWebsiteIdState] = useState<string | null>(() => {
    return localStorage.getItem("spark_active_website_id") || null;
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [audits, setAudits] = useState<AuditResult[]>([]);
  const [auditsLoading, setAuditsLoading] = useState<boolean>(false);

  // Subscribe to real-time websites from Firestore when user is logged in
  useEffect(() => {
    if (!user) {
      setWebsites([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = dbService.subscribeWebsites(user.uid, (sites) => {
      setWebsites(sites);
      setLoading(false);

      // If activeWebsiteId is not set or not in list, pick the first one
      if (sites.length > 0) {
        if (!activeWebsiteId || !sites.some((s) => s.id === activeWebsiteId)) {
          setActiveWebsiteIdState(sites[0].id);
          localStorage.setItem("spark_active_website_id", sites[0].id);
        }
      } else {
        setActiveWebsiteIdState(null);
        localStorage.removeItem("spark_active_website_id");
      }
    });

    return () => unsubscribe();
  }, [user]);

  const setActiveWebsiteId = (id: string | null) => {
    setActiveWebsiteIdState(id);
    if (id) {
      localStorage.setItem("spark_active_website_id", id);
    } else {
      localStorage.removeItem("spark_active_website_id");
    }
  };

  const activeWebsite = websites.find((s) => s.id === activeWebsiteId) || websites[0] || null;

  // Load audits for active website
  const refreshAudits = async () => {
    if (!activeWebsite) {
      setAudits([]);
      return;
    }
    setAuditsLoading(true);
    try {
      const list = await dbService.getAudits(activeWebsite.id);
      setAudits(list);
    } catch (e) {
      console.error("Failed to load audits:", e);
    } finally {
      setAuditsLoading(false);
    }
  };

  useEffect(() => {
    if (activeWebsite) {
      refreshAudits();
    } else {
      setAudits([]);
    }
  }, [activeWebsite?.id]);

  const createWebsite = async (data: { name: string; url: string; industry?: string; targetKeywords?: string[]; targetRegions?: string[] }): Promise<Website> => {
    if (!user) throw new Error("Must be logged in to create a website");
    const newSite = await dbService.addWebsite(user.uid, data);
    setActiveWebsiteId(newSite.id);
    return newSite;
  };

  const updateWebsite = async (id: string, data: Partial<Website>): Promise<void> => {
    await dbService.updateWebsite(id, data);
  };

  const deleteWebsite = async (id: string): Promise<void> => {
    await dbService.deleteWebsite(id);
    if (activeWebsiteId === id) {
      const remaining = websites.filter((w) => w.id !== id);
      const nextId = remaining.length > 0 ? remaining[0].id : null;
      setActiveWebsiteId(nextId);
    }
  };

  const runAudit = async (websiteId: string, customUrl?: string): Promise<AuditResult> => {
    if (!user) throw new Error("Must be logged in to run an audit");
    const site = websites.find((w) => w.id === websiteId) || activeWebsite;
    const targetUrl = customUrl || site?.url;
    if (!targetUrl) throw new Error("Website URL not found");

    // Call server audit endpoint
    const res = await fetch("/api/ai/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: targetUrl,
        websiteId: site?.id || websiteId,
        userId: user.uid,
        domain: site?.domain,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Audit request failed" }));
      throw new Error(err.error || "Failed to execute audit");
    }

    const data: AuditResult = await res.json();
    const auditId = data.id || "audit_" + Date.now();
    const auditResult: AuditResult = {
      ...data,
      id: auditId,
      websiteId: site?.id || websiteId,
      userId: user.uid,
      url: targetUrl,
      domain: data.domain || site?.domain || targetUrl.replace(/^https?:\/\//i, "").split("/")[0],
      createdAt: data.createdAt || new Date().toISOString(),
      status: "completed",
    };

    await dbService.saveAuditResult(auditResult);
    await refreshAudits();
    return auditResult;
  };

  return (
    <WebsiteContext.Provider
      value={{
        websites,
        activeWebsite,
        activeWebsiteId,
        loading,
        audits,
        auditsLoading,
        setActiveWebsiteId,
        createWebsite,
        updateWebsite,
        deleteWebsite,
        runAudit,
        refreshAudits,
      }}
    >
      {children}
    </WebsiteContext.Provider>
  );
}

export function useWebsites() {
  const context = useContext(WebsiteContext);
  if (!context) {
    throw new Error("useWebsites must be used within a WebsiteProvider");
  }
  return context;
}
