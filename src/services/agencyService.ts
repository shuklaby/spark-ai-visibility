import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import {
  Agency,
  AgencyClient,
  AgencyProject,
  AgencyMember,
  WhiteLabelSettings,
  AgencyRole
} from "../types";

export const agencyService = {
  // Agency Entity
  async getOrCreateAgency(userId: string, userEmail: string, userName: string): Promise<Agency> {
    try {
      const q = query(collection(db, "agencies"), where("ownerId", "==", userId));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const d = snap.docs[0];
        return { id: d.id, ...d.data() } as Agency;
      }

      // Create default agency for this user
      const agencyId = "agency_" + userId.substring(0, 10);
      const newAgency: Agency = {
        id: agencyId,
        ownerId: userId,
        name: `${userName || "Growth"} Digital Agency`,
        email: userEmail,
        website: "https://agency.example.com",
        brandTagline: "Generative AI Search & Visibility Experts",
        brandColor: "#4f46e5",
        accentColor: "#06b6d4",
        customFooterText: "Confidential AI Visibility Assessment • Prepared for Client Use Only",
        hidePoweredBy: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "agencies", agencyId), newAgency);

      // Add owner as first team member
      const memberId = "mem_" + userId.substring(0, 8);
      const ownerMember: AgencyMember = {
        id: memberId,
        agencyId,
        userId,
        email: userEmail,
        name: userName || "Agency Owner",
        role: "Owner",
        status: "active",
        joinedAt: new Date().toISOString(),
        creditsUsed: 0,
      };
      await setDoc(doc(db, "agency_members", memberId), ownerMember);

      // Create initial white-label settings
      const wlSettings: WhiteLabelSettings = {
        agencyId,
        userId,
        agencyName: newAgency.name,
        logoUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=240&auto=format&fit=crop&q=80",
        website: newAgency.website || "https://agency.example.com",
        email: userEmail,
        brandTagline: newAgency.brandTagline || "AI Visibility & Search Optimization",
        brandColor: "#4f46e5",
        accentColor: "#06b6d4",
        customFooterText: newAgency.customFooterText || "",
        hidePoweredBy: false,
        isAgencyPlanOnly: true,
        updatedAt: new Date().toISOString(),
      };
      await setDoc(doc(db, "white_label_settings", agencyId), wlSettings);

      return newAgency;
    } catch (error) {
      console.error("Error getOrCreateAgency:", error);
      // Return safe fallback
      return {
        id: "agency_" + userId,
        ownerId: userId,
        name: `${userName || "Growth"} Digital Agency`,
        email: userEmail,
        website: "https://agency.example.com",
        brandTagline: "Generative AI Search & Visibility Experts",
        brandColor: "#4f46e5",
        accentColor: "#06b6d4",
        customFooterText: "Confidential AI Visibility Assessment",
        hidePoweredBy: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
  },

  async updateAgency(agencyId: string, updates: Partial<Agency>): Promise<void> {
    try {
      const ref = doc(db, "agencies", agencyId);
      await setDoc(ref, {
        ...updates,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    } catch (e) {
      console.error("Error updating agency:", e);
    }
  },

  // Clients Management
  async getClients(agencyId: string): Promise<AgencyClient[]> {
    try {
      const q = query(collection(db, "agency_clients"), where("agencyId", "==", agencyId));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as AgencyClient));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return list;
    } catch (error) {
      console.error("Error getClients:", error);
      return [];
    }
  },

  subscribeClients(agencyId: string, onUpdate: (clients: AgencyClient[]) => void) {
    const q = query(collection(db, "agency_clients"), where("agencyId", "==", agencyId));
    return onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as AgencyClient));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(list);
    }, (err) => {
      console.error("subscribeClients error:", err);
    });
  },

  async addClient(agencyId: string, userId: string, data: Omit<AgencyClient, "id" | "agencyId" | "userId" | "createdAt" | "updatedAt">): Promise<AgencyClient> {
    const clientId = "client_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);
    const newClient: AgencyClient = {
      id: clientId,
      agencyId,
      userId,
      ...data,
      creditsUsedThisMonth: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, "agency_clients", clientId), newClient);
    return newClient;
  },

  async updateClient(clientId: string, updates: Partial<AgencyClient>): Promise<void> {
    const ref = doc(db, "agency_clients", clientId);
    await setDoc(ref, {
      ...updates,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  },

  async deleteClient(clientId: string): Promise<void> {
    await deleteDoc(doc(db, "agency_clients", clientId));
  },

  // Projects Management
  async getProjects(agencyId: string): Promise<AgencyProject[]> {
    try {
      const q = query(collection(db, "agency_projects"), where("agencyId", "==", agencyId));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as AgencyProject));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return list;
    } catch (error) {
      console.error("Error getProjects:", error);
      return [];
    }
  },

  subscribeProjects(agencyId: string, onUpdate: (projects: AgencyProject[]) => void) {
    const q = query(collection(db, "agency_projects"), where("agencyId", "==", agencyId));
    return onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as AgencyProject));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(list);
    }, (err) => {
      console.error("subscribeProjects error:", err);
    });
  },

  async addProject(agencyId: string, userId: string, data: Omit<AgencyProject, "id" | "agencyId" | "userId" | "createdAt" | "updatedAt">): Promise<AgencyProject> {
    const projectId = "proj_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);
    const newProj: AgencyProject = {
      id: projectId,
      agencyId,
      userId,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, "agency_projects", projectId), newProj);
    return newProj;
  },

  async updateProject(projectId: string, updates: Partial<AgencyProject>): Promise<void> {
    const ref = doc(db, "agency_projects", projectId);
    await setDoc(ref, {
      ...updates,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  },

  async deleteProject(projectId: string): Promise<void> {
    await deleteDoc(doc(db, "agency_projects", projectId));
  },

  // Team Members & Roles Management
  async getMembers(agencyId: string): Promise<AgencyMember[]> {
    try {
      const q = query(collection(db, "agency_members"), where("agencyId", "==", agencyId));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as AgencyMember));
      return list;
    } catch (error) {
      console.error("Error getMembers:", error);
      return [];
    }
  },

  subscribeMembers(agencyId: string, onUpdate: (members: AgencyMember[]) => void) {
    const q = query(collection(db, "agency_members"), where("agencyId", "==", agencyId));
    return onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as AgencyMember));
      onUpdate(list);
    }, (err) => {
      console.error("subscribeMembers error:", err);
    });
  },

  async addMember(agencyId: string, data: Omit<AgencyMember, "id" | "agencyId" | "joinedAt">): Promise<AgencyMember> {
    const memberId = "mem_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);
    const newMember: AgencyMember = {
      id: memberId,
      agencyId,
      ...data,
      joinedAt: new Date().toISOString(),
      creditsUsed: 0,
    };
    await setDoc(doc(db, "agency_members", memberId), newMember);
    return newMember;
  },

  async updateMemberRole(memberId: string, role: AgencyRole): Promise<void> {
    const ref = doc(db, "agency_members", memberId);
    await setDoc(ref, {
      role,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  },

  async removeMember(memberId: string): Promise<void> {
    await deleteDoc(doc(db, "agency_members", memberId));
  },

  // White-Label Settings
  async getWhiteLabelSettings(agencyId: string): Promise<WhiteLabelSettings | null> {
    try {
      const snap = await getDoc(doc(db, "white_label_settings", agencyId));
      if (snap.exists()) {
        return snap.data() as WhiteLabelSettings;
      }
      return null;
    } catch (error) {
      console.error("Error getWhiteLabelSettings:", error);
      return null;
    }
  },

  async saveWhiteLabelSettings(settings: WhiteLabelSettings): Promise<void> {
    const ref = doc(db, "white_label_settings", settings.agencyId);
    await setDoc(ref, {
      ...settings,
      updatedAt: new Date().toISOString(),
    }, { merge: true });

    // Also update parent agency record
    await this.updateAgency(settings.agencyId, {
      name: settings.agencyName,
      logoUrl: settings.logoUrl,
      website: settings.website,
      email: settings.email,
      brandTagline: settings.brandTagline,
      brandColor: settings.brandColor,
      accentColor: settings.accentColor,
      customFooterText: settings.customFooterText,
      hidePoweredBy: settings.hidePoweredBy,
    });
  }
};
