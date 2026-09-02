import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import {
  Agency,
  AgencyClient,
  AgencyProject,
  AgencyMember,
  WhiteLabelSettings,
  AgencyRole
} from "../types";
import { useAuth } from "./AuthContext";
import { useWebsites } from "./WebsiteContext";
import { agencyService } from "../services/agencyService";

interface AgencyContextType {
  agency: Agency | null;
  clients: AgencyClient[];
  projects: AgencyProject[];
  members: AgencyMember[];
  whiteLabelSettings: WhiteLabelSettings | null;
  activeClient: AgencyClient | null;
  setActiveClientId: (id: string | null) => void;
  loading: boolean;
  
  // Roles & Permissions
  currentRole: AgencyRole;
  effectiveRole: AgencyRole;
  setEffectiveRole: (role: AgencyRole) => void;
  canManageTeam: boolean;
  canManageClients: boolean;
  canEditProjects: boolean;
  canGenerateReports: boolean;
  canConfigureWhiteLabel: boolean;
  isAgencyPlan: boolean;

  // AI Credit Aggregations
  totalAllocatedCredits: number;
  totalUsedCredits: number;

  // Actions
  addClient: (data: Omit<AgencyClient, "id" | "agencyId" | "userId" | "createdAt" | "updatedAt">) => Promise<AgencyClient>;
  updateClient: (id: string, updates: Partial<AgencyClient>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;

  addProject: (data: Omit<AgencyProject, "id" | "agencyId" | "userId" | "createdAt" | "updatedAt">) => Promise<AgencyProject>;
  updateProject: (id: string, updates: Partial<AgencyProject>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  inviteMember: (data: Omit<AgencyMember, "id" | "agencyId" | "joinedAt">) => Promise<AgencyMember>;
  updateMemberRole: (id: string, role: AgencyRole) => Promise<void>;
  removeMember: (id: string) => Promise<void>;

  saveWhiteLabelSettings: (settings: WhiteLabelSettings) => Promise<void>;
  refreshAgencyData: () => Promise<void>;
}

const AgencyContext = createContext<AgencyContextType | undefined>(undefined);

// Initial Demo Clients for instant out-of-the-box exploration
const DEMO_CLIENTS: Omit<AgencyClient, "id" | "agencyId" | "userId" | "createdAt" | "updatedAt">[] = [
  {
    name: "Dr. Alistair Finch",
    companyName: "Apex Orthodontics & Dental Care",
    email: "contact@apexortho-dental.com",
    phone: "+1 (555) 234-8900",
    website: "https://apexortho-dental.com",
    industry: "Healthcare & Dental",
    status: "active",
    monthlyCreditLimit: 500,
    creditsUsedThisMonth: 140,
    assignedMemberIds: ["mem_sarah", "mem_alex"],
    notes: "Focus on local map pack GEO optimization and AI Search citations for Invisalign queries.",
    logoUrl: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=120&auto=format&fit=crop&q=80",
    activeProjectsCount: 2,
    lastAuditScore: 78,
    lastAuditDate: "2026-08-28T10:30:00Z"
  },
  {
    name: "Elena Rostova",
    companyName: "Nordic Wave SaaS & Cloud",
    email: "elena@nordicwavesoftware.io",
    phone: "+1 (555) 876-5432",
    website: "https://nordicwavesoftware.io",
    industry: "B2B SaaS / Enterprise Cloud",
    status: "active",
    monthlyCreditLimit: 1200,
    creditsUsedThisMonth: 640,
    assignedMemberIds: ["mem_alex"],
    notes: "Aggressive AEO answer-engine strategy targeting ChatGPT and Perplexity software recommendations.",
    logoUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=120&auto=format&fit=crop&q=80",
    activeProjectsCount: 3,
    lastAuditScore: 84,
    lastAuditDate: "2026-08-30T14:15:00Z"
  },
  {
    name: "Marcus Vance",
    companyName: "Vance Legal & IP Partners",
    email: "mvance@vance-iplaw.com",
    phone: "+1 (555) 432-1098",
    website: "https://vance-iplaw.com",
    industry: "Legal & Professional Services",
    status: "active",
    monthlyCreditLimit: 800,
    creditsUsedThisMonth: 290,
    assignedMemberIds: ["mem_sarah"],
    notes: "Requires formal white-label monthly compliance reports for senior managing partners.",
    logoUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=120&auto=format&fit=crop&q=80",
    activeProjectsCount: 1,
    lastAuditScore: 72,
    lastAuditDate: "2026-08-25T09:00:00Z"
  }
];

const DEMO_MEMBERS: Omit<AgencyMember, "id" | "agencyId" | "joinedAt">[] = [
  {
    email: "alex.kumar@growthagency.com",
    name: "Alex Kumar",
    role: "Admin",
    status: "active",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    creditsUsed: 420,
    assignedClientIds: ["client_1", "client_2"]
  },
  {
    email: "sarah.chen@growthagency.com",
    name: "Sarah Chen",
    role: "Editor",
    status: "active",
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80",
    creditsUsed: 280,
    assignedClientIds: ["client_1", "client_3"]
  },
  {
    email: "david.miller@growthagency.com",
    name: "David Miller",
    role: "Viewer",
    status: "active",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    creditsUsed: 0,
    assignedClientIds: ["client_2"]
  }
];

export function AgencyProvider({ children }: { children: React.ReactNode }) {
  const { user, profile } = useAuth();
  const [agency, setAgency] = useState<Agency | null>(null);
  const [clients, setClients] = useState<AgencyClient[]>([]);
  const [projects, setProjects] = useState<AgencyProject[]>([]);
  const [members, setMembers] = useState<AgencyMember[]>([]);
  const [whiteLabelSettings, setWhiteLabelSettings] = useState<WhiteLabelSettings | null>(null);
  const [activeClientId, setActiveClientId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Role management & simulation
  const [effectiveRole, setEffectiveRole] = useState<AgencyRole>("Owner");

  const isAgencyPlan = useMemo(() => {
    return (profile?.plan || "").toLowerCase() === "agency";
  }, [profile?.plan]);

  // Actual role based on membership or ownership
  const currentRole: AgencyRole = useMemo(() => {
    if (!user || !agency) return "Owner";
    if (agency.ownerId === user.uid) return "Owner";
    const myMember = members.find((m) => m.userId === user.uid || m.email === user.email);
    return myMember ? myMember.role : "Owner";
  }, [user, agency, members]);

  // RBAC Permission Gates based on effectiveRole
  const canManageTeam = effectiveRole === "Owner" || effectiveRole === "Admin";
  const canManageClients = effectiveRole === "Owner" || effectiveRole === "Admin" || effectiveRole === "Editor";
  const canEditProjects = effectiveRole === "Owner" || effectiveRole === "Admin" || effectiveRole === "Editor";
  const canGenerateReports = effectiveRole === "Owner" || effectiveRole === "Admin" || effectiveRole === "Editor";
  const canConfigureWhiteLabel = effectiveRole === "Owner" || effectiveRole === "Admin";

  // Aggregated Credits
  const totalAllocatedCredits = useMemo(() => {
    return clients.reduce((acc, c) => acc + (c.monthlyCreditLimit || 0), 0);
  }, [clients]);

  const totalUsedCredits = useMemo(() => {
    return clients.reduce((acc, c) => acc + (c.creditsUsedThisMonth || 0), 0);
  }, [clients]);

  const activeClient = useMemo(() => {
    if (!activeClientId) return clients[0] || null;
    return clients.find((c) => c.id === activeClientId) || clients[0] || null;
  }, [clients, activeClientId]);

  // Initialize Agency data
  const loadAgencyData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const userAgency = await agencyService.getOrCreateAgency(
        user.uid,
        user.email || "agency@spark.ai",
        profile?.displayName || "Growth"
      );
      setAgency(userAgency);

      // Load white label settings
      let wl = await agencyService.getWhiteLabelSettings(userAgency.id);
      if (!wl) {
        wl = {
          agencyId: userAgency.id,
          userId: user.uid,
          agencyName: userAgency.name,
          logoUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=240&auto=format&fit=crop&q=80",
          website: userAgency.website || "https://growthagency.com",
          email: user.email || "hello@growthagency.com",
          brandTagline: userAgency.brandTagline || "AI Visibility & Generative Search Agency",
          brandColor: "#4f46e5",
          accentColor: "#06b6d4",
          customFooterText: userAgency.customFooterText || "Proprietary AI Visibility Assessment",
          hidePoweredBy: false,
          isAgencyPlanOnly: true,
          updatedAt: new Date().toISOString(),
        };
        await agencyService.saveWhiteLabelSettings(wl);
      }
      setWhiteLabelSettings(wl);

      // Load clients
      let existingClients = await agencyService.getClients(userAgency.id);
      if (existingClients.length === 0) {
        // Seed default demo clients for seamless experience
        const created: AgencyClient[] = [];
        for (const demo of DEMO_CLIENTS) {
          const c = await agencyService.addClient(userAgency.id, user.uid, demo);
          created.push(c);
        }
        existingClients = created;
      }
      setClients(existingClients);

      // Load projects
      let existingProjects = await agencyService.getProjects(userAgency.id);
      if (existingProjects.length === 0 && existingClients.length > 0) {
        const p1 = await agencyService.addProject(userAgency.id, user.uid, {
          clientId: existingClients[0].id,
          clientName: existingClients[0].companyName,
          name: "Local GEO & Direct Answer Optimization",
          description: "Entity structured schema and Google AI Overview optimization for top local keywords.",
          websiteUrl: existingClients[0].website || "https://apexortho-dental.com",
          status: "active",
          priority: "High",
          targetKeywords: ["invisalign dentist near me", "emergency orthodontic repair", "clear aligners cost"],
          tasksTotal: 12,
          tasksCompleted: 8,
          dueDate: "2026-09-15",
        });
        const p2 = await agencyService.addProject(userAgency.id, user.uid, {
          clientId: existingClients[1]?.id || existingClients[0].id,
          clientName: existingClients[1]?.companyName || existingClients[0].companyName,
          name: "Perplexity & ChatGPT Brand Citation Engine",
          description: "Technical citation engineering and authoritative comparison content creation.",
          websiteUrl: existingClients[1]?.website || "https://nordicwavesoftware.io",
          status: "in_progress",
          priority: "High",
          targetKeywords: ["best cloud workflow platform", "nordic wave vs competitors", "enterprise ai automations"],
          tasksTotal: 15,
          tasksCompleted: 6,
          dueDate: "2026-09-28",
        });
        existingProjects = [p1, p2];
      }
      setProjects(existingProjects);

      // Load members
      let existingMembers = await agencyService.getMembers(userAgency.id);
      if (existingMembers.length <= 1) {
        for (const demoMem of DEMO_MEMBERS) {
          await agencyService.addMember(userAgency.id, demoMem);
        }
        existingMembers = await agencyService.getMembers(userAgency.id);
      }
      setMembers(existingMembers);

    } catch (err) {
      console.error("Error initializing agency context:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgencyData();
  }, [user?.uid]);

  // Client Actions
  const addClient = async (data: Omit<AgencyClient, "id" | "agencyId" | "userId" | "createdAt" | "updatedAt">) => {
    if (!agency || !user) throw new Error("No active agency");
    const newClient = await agencyService.addClient(agency.id, user.uid, data);
    setClients((prev) => [newClient, ...prev]);
    return newClient;
  };

  const updateClient = async (id: string, updates: Partial<AgencyClient>) => {
    await agencyService.updateClient(id, updates);
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c)));
  };

  const deleteClient = async (id: string) => {
    await agencyService.deleteClient(id);
    setClients((prev) => prev.filter((c) => c.id !== id));
    if (activeClientId === id) {
      setActiveClientId(null);
    }
  };

  // Project Actions
  const addProject = async (data: Omit<AgencyProject, "id" | "agencyId" | "userId" | "createdAt" | "updatedAt">) => {
    if (!agency || !user) throw new Error("No active agency");
    const newProj = await agencyService.addProject(agency.id, user.uid, data);
    setProjects((prev) => [newProj, ...prev]);
    return newProj;
  };

  const updateProject = async (id: string, updates: Partial<AgencyProject>) => {
    await agencyService.updateProject(id, updates);
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p)));
  };

  const deleteProject = async (id: string) => {
    await agencyService.deleteProject(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  // Team Member Actions
  const inviteMember = async (data: Omit<AgencyMember, "id" | "agencyId" | "joinedAt">) => {
    if (!agency) throw new Error("No active agency");
    const newMember = await agencyService.addMember(agency.id, data);
    setMembers((prev) => [...prev, newMember]);
    return newMember;
  };

  const updateMemberRole = async (id: string, role: AgencyRole) => {
    await agencyService.updateMemberRole(id, role);
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));
  };

  const removeMember = async (id: string) => {
    await agencyService.removeMember(id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  // White-label settings
  const saveWhiteLabelSettings = async (settings: WhiteLabelSettings) => {
    if (!agency) return;
    await agencyService.saveWhiteLabelSettings(settings);
    setWhiteLabelSettings(settings);
    setAgency((prev) => prev ? {
      ...prev,
      name: settings.agencyName,
      logoUrl: settings.logoUrl,
      website: settings.website,
      email: settings.email,
      brandTagline: settings.brandTagline,
      brandColor: settings.brandColor,
      accentColor: settings.accentColor,
      customFooterText: settings.customFooterText,
      hidePoweredBy: settings.hidePoweredBy,
    } : null);
  };

  return (
    <AgencyContext.Provider
      value={{
        agency,
        clients,
        projects,
        members,
        whiteLabelSettings,
        activeClient,
        setActiveClientId,
        loading,
        currentRole,
        effectiveRole,
        setEffectiveRole,
        canManageTeam,
        canManageClients,
        canEditProjects,
        canGenerateReports,
        canConfigureWhiteLabel,
        isAgencyPlan,
        totalAllocatedCredits,
        totalUsedCredits,
        addClient,
        updateClient,
        deleteClient,
        addProject,
        updateProject,
        deleteProject,
        inviteMember,
        updateMemberRole,
        removeMember,
        saveWhiteLabelSettings,
        refreshAgencyData: loadAgencyData,
      }}
    >
      {children}
    </AgencyContext.Provider>
  );
}

export function useAgency() {
  const context = useContext(AgencyContext);
  if (!context) {
    throw new Error("useAgency must be used within an AgencyProvider");
  }
  return context;
}
