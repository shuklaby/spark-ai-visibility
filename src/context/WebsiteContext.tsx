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
  runAudit: (websiteId?: string, customUrl?: string) => Promise<AuditResult>;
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
    if (!user || !user.uid) {
      setWebsites([]);
      setActiveWebsiteIdState(null);
      setAudits([]);
      setLoading(false);
      return;
    }

    // Reset websites and audits when switching users to prevent cross-account data leakage
    setWebsites([]);
    setAudits([]);
    setLoading(true);

    const userUid = user.uid;
    const unsubscribe = dbService.subscribeWebsites(userUid, (sites) => {
      // Ensure only sites belonging to this user are maintained in state
      const userSites = sites.filter((s) => s.userId === userUid || (s as any).ownerId === userUid);
      setWebsites(userSites);
      setLoading(false);

      // Account-scoped active website persistence
      const storageKey = `spark_active_website_${userUid}`;
      const storedActiveId = localStorage.getItem(storageKey);

      if (userSites.length > 0) {
        if (storedActiveId && userSites.some((s) => s.id === storedActiveId)) {
          setActiveWebsiteIdState(storedActiveId);
        } else if (!activeWebsiteId || !userSites.some((s) => s.id === activeWebsiteId)) {
          setActiveWebsiteIdState(userSites[0].id);
          localStorage.setItem(storageKey, userSites[0].id);
        }
      } else {
        setActiveWebsiteIdState(null);
        localStorage.removeItem(storageKey);
      }
    });

    return () => unsubscribe();
  }, [user?.uid]);

  const setActiveWebsiteId = (id: string | null) => {
    setActiveWebsiteIdState(id);
    if (user?.uid) {
      const storageKey = `spark_active_website_${user.uid}`;
      if (id) {
        localStorage.setItem(storageKey, id);
      } else {
        localStorage.removeItem(storageKey);
      }
    }
  };

  const activeWebsite = websites.find((s) => s.id === activeWebsiteId) || websites[0] || null;

  // Load audits for active website
  const refreshAudits = async () => {
    if (!activeWebsite || !user?.uid) {
      setAudits([]);
      return;
    }
    setAuditsLoading(true);
    try {
      const list = await dbService.getAudits(activeWebsite.id);
      const filtered = list.filter((a) => !a.userId || a.userId === user.uid || (a as any).ownerId === user.uid);
      setAudits(filtered);
    } catch (e) {
      console.error("Failed to load audits:", e);
    } finally {
      setAuditsLoading(false);
    }
  };

  useEffect(() => {
    if (activeWebsite && user?.uid) {
      refreshAudits();
    } else {
      setAudits([]);
    }
  }, [activeWebsite?.id, user?.uid]);

  const createWebsite = async (data: { name: string; url: string; industry?: string; targetKeywords?: string[]; targetRegions?: string[] }): Promise<Website> => {
    if (!user || !user.uid) throw new Error("Must be logged in to create a website");

    let cleanUrl = data.url.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = "https://" + cleanUrl;
    }
    let domain = "";
    try {
      domain = new URL(cleanUrl).hostname.toLowerCase();
    } catch {
      domain = cleanUrl.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
    }

    // Check if website already exists in this user's account
    const isDuplicate = websites.some((w) => {
      const existingDomain = (w.domain || "").toLowerCase();
      const existingUrl = (w.url || "").toLowerCase().replace(/\/+$/, "");
      const normalizedNew = cleanUrl.toLowerCase().replace(/\/+$/, "");
      return existingDomain === domain || existingUrl === normalizedNew;
    });

    if (isDuplicate) {
      throw new Error("This website is already added to your account.");
    }

    const newSite = await dbService.addWebsite(user.uid, data);
    setActiveWebsiteId(newSite.id);
    return newSite;
  };

  const updateWebsite = async (id: string, data: Partial<Website>): Promise<void> => {
    if (!user) throw new Error("Must be logged in to update a website");
    const site = websites.find((w) => w.id === id);
    if (!site || (site.userId !== user.uid && (site as any).ownerId !== user.uid)) {
      throw new Error("Unauthorized: You do not own this website.");
    }
    await dbService.updateWebsite(id, data);
  };

  const deleteWebsite = async (id: string): Promise<void> => {
    if (!user) throw new Error("Must be logged in to delete a website");
    const site = websites.find((w) => w.id === id);
    if (!site || (site.userId !== user.uid && (site as any).ownerId !== user.uid)) {
      throw new Error("Unauthorized: You do not own this website.");
    }
    await dbService.deleteWebsite(id);
    if (activeWebsiteId === id) {
      const remaining = websites.filter((w) => w.id !== id);
      const nextId = remaining.length > 0 ? remaining[0].id : null;
      setActiveWebsiteId(nextId);
    }
  };

  const runAudit = async (websiteId?: string, customUrl?: string): Promise<AuditResult> => {
    // 1. Verify Firebase authentication
    if (!user || !user.uid) {
      throw new Error("Must be authenticated to run a seller visibility audit.");
    }

    // 2. Get authenticated UID
    const authUid = user.uid;
    console.log(`[Spark Audit] Authenticated UID: ${authUid} | Email: ${user.email || "No email"}`);

    // Resolve target URL
    let targetUrl = (customUrl || "").trim();
    let site: Website | undefined;

    if (websiteId) {
      // 3. Verify the selected website/project belongs to that UID
      site = websites.find((w) => w.id === websiteId && (w.userId === authUid || (w as any).ownerId === authUid));
      if (!site && websites.some((w) => w.id === websiteId)) {
        throw new Error("Unauthorized: You do not own this website project.");
      }
    } else {
      site = activeWebsite && (activeWebsite.userId === authUid || (activeWebsite as any).ownerId === authUid) ? activeWebsite : undefined;
    }
    
    if (!targetUrl && site) {
      targetUrl = site.url;
    }

    if (!targetUrl && !site && websites.length > 0) {
      const ownedSites = websites.filter((w) => w.userId === authUid || (w as any).ownerId === authUid);
      if (ownedSites.length > 0) {
        site = ownedSites[0];
        targetUrl = site.url;
      }
    }

    if (!targetUrl) {
      throw new Error("Website URL is required. Please enter a valid URL (e.g. https://yourdomain.com).");
    }

    // Clean and normalize URL
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = "https://" + targetUrl;
    }

    let parsedDomain = "";
    try {
      parsedDomain = new URL(targetUrl).hostname.toLowerCase();
    } catch {
      parsedDomain = targetUrl.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
    }

    // Auto-create or associate a website project for the user if none matches
    let targetWebsiteId = site?.id || websiteId || "";
    if (!targetWebsiteId || targetWebsiteId.startsWith("temp_") || !websites.some((w) => w.id === targetWebsiteId && (w.userId === authUid || (w as any).ownerId === authUid))) {
      try {
        const existingSiteWithDomain = websites.find((w) => 
          (w.userId === authUid || (w as any).ownerId === authUid) && 
          ((w.domain || "").toLowerCase() === parsedDomain || (w.url || "").toLowerCase().replace(/\/+$/, "") === targetUrl.toLowerCase().replace(/\/+$/, ""))
        );

        if (existingSiteWithDomain) {
          targetWebsiteId = existingSiteWithDomain.id;
          setActiveWebsiteId(targetWebsiteId);
        } else {
          console.log(`[Spark Audit] Creating new website project for user UID: ${authUid}, Domain: ${parsedDomain}`);
          const newWebsite = await dbService.addWebsite(authUid, {
            name: parsedDomain,
            url: targetUrl,
          });
          targetWebsiteId = newWebsite.id;
          setActiveWebsiteId(newWebsite.id);
        }
      } catch (siteErr: any) {
        if (siteErr.message?.includes("already added")) {
          const recheck = websites.find((w) => (w.domain || "").toLowerCase() === parsedDomain);
          if (recheck) {
            targetWebsiteId = recheck.id;
            setActiveWebsiteId(recheck.id);
          }
        } else {
          console.warn("[Spark Audit] Auto-website creation warning:", siteErr);
        }
      }
    }

    console.log(`[Spark Audit] Audit request started for URL: ${targetUrl} | Website ID: ${targetWebsiteId} | User UID: ${authUid}`);

    // Deduct AI credits for audit (non-blocking if credit check encounters soft warning)
    try {
      const creditCheck = await dbService.deductCredits({
        userId: authUid,
        userEmail: user.email || undefined,
        operation: "Website audit",
        creditsToDeduct: 5,
        websiteId: targetWebsiteId,
        websiteDomain: parsedDomain,
        details: `Deep multi-pillar visibility audit for ${targetUrl}`,
      });

      if (!creditCheck.success && creditCheck.error?.includes("Insufficient")) {
        console.warn("[Spark Audit] Credit check warning:", creditCheck.error);
        throw new Error(creditCheck.error);
      }
    } catch (creditErr: any) {
      if (creditErr.message?.includes("Insufficient")) {
        throw creditErr;
      }
      console.warn("[Spark Audit] Credit deduction non-critical warning:", creditErr);
    }

    // 4. Run the existing audit engine
    const res = await fetch("/api/ai/audit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": authUid,
        "x-user-plan": "free",
      },
      body: JSON.stringify({
        url: targetUrl,
        websiteId: targetWebsiteId,
        userId: authUid,
        domain: parsedDomain,
      }),
    });

    console.log(`[Spark Audit] Audit API response status: ${res.status}`);

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Audit request failed on server" }));
      console.error("[Spark Audit] API Error:", err);
      throw new Error(err.error || "Failed to execute audit. Please check your URL and try again.");
    }

    const data: AuditResult = await res.json();
    const auditId = data.id || "audit_" + Date.now();
    const auditResult: AuditResult = {
      ...data,
      id: auditId,
      websiteId: targetWebsiteId,
      userId: authUid,
      ownerId: authUid,
      url: targetUrl,
      domain: data.domain || parsedDomain,
      createdAt: data.createdAt || new Date().toISOString(),
      status: "completed",
    };

    console.log(`[Spark Audit] Audit completed with score: ${auditResult.overallScore} | ID: ${auditId}`);

    // 5. Save the audit under the correct owner's project
    try {
      await dbService.saveAuditResult(auditResult);
      console.log(`[Spark Audit] Firestore save status: SUCCESS for audit ID: ${auditResult.id}`);
    } catch (saveErr) {
      console.error(`[Spark Audit] Firestore save status: ERROR`, saveErr);
    }

    // 6. Display the result exactly as it currently does
    setAudits((prev) => [auditResult, ...prev.filter((a) => a.id !== auditResult.id)]);
    
    // Background refresh
    refreshAudits().catch((e) => console.warn("Background refresh audits error:", e));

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
