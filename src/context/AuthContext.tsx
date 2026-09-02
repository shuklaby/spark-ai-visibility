import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, authService, dbService, db } from "../lib/firebase";
import { UserProfile, CreditTransaction, PaymentRecord, SubscriptionPlanType, SubscriptionStatus, CreditOperationType } from "../types";
import { getPlanConfig, getOperationCost } from "../config/plans";

export const isEmailOrRoleAdmin = (user: User | null, profile: UserProfile | null): boolean => {
  if (!user) return false;
  const adminEmails = [
    "shukla.by@gmail.com",
    "admin@spark.ai",
    "support@spark.ai",
    "admin@sparkvisibility.ai",
    "admin@sparkgentech.com"
  ];
  if (user.email && adminEmails.includes(user.email.toLowerCase())) return true;
  if (profile?.role === "admin" || profile?.isAdmin === true) return true;
  return false;
};

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isSuspended: boolean;
  creditsRemaining: number;
  creditsTotal: number;
  creditsUsed: number;
  subscriptionStatus: SubscriptionStatus;
  login: (email: string, pass: string) => Promise<User>;
  register: (email: string, pass: string, name: string) => Promise<User>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<User>;
  refreshProfile: () => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
  deductCredits: (
    operation: CreditOperationType | string,
    websiteId?: string,
    websiteDomain?: string,
    details?: string
  ) => Promise<{ success: boolean; error?: string; remainingCredits: number }>;
  hasCreditsFor: (operation: CreditOperationType | string) => boolean;
  updateSubscription: (
    plan: SubscriptionPlanType,
    status: SubscriptionStatus,
    renewalDate?: string,
    subscriptionId?: string,
    customerId?: string
  ) => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfile = async (uid: string) => {
    try {
      const data = await dbService.getUserProfile(uid);
      if (data) {
        // Ensure credit fields exist
        const plan = data.plan || "free";
        const planConfig = getPlanConfig(plan);
        const creditsTotal = data.creditsTotal !== undefined ? data.creditsTotal : planConfig.creditsPerMonth;
        const creditsUsed = data.creditsUsed || 0;
        const creditsRemaining = data.creditsRemaining !== undefined ? data.creditsRemaining : Math.max(0, creditsTotal - creditsUsed);

        const normalizedProfile: UserProfile = {
          ...data,
          plan,
          subscriptionStatus: data.subscriptionStatus || "active",
          creditsTotal,
          creditsUsed,
          creditsRemaining,
        };
        setProfile(normalizedProfile);
      } else {
        // Create default profile if none exists
        const freePlan = getPlanConfig("free");
        const newProf: UserProfile = {
          uid,
          email: auth.currentUser?.email || "",
          displayName: auth.currentUser?.displayName || "Spark User",
          plan: "free",
          subscriptionStatus: "active",
          creditsTotal: freePlan.creditsPerMonth,
          creditsUsed: 0,
          creditsRemaining: freePlan.creditsPerMonth,
          renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          monthlyCreditsAllocatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        };
        await dbService.updateUserProfile(uid, newProf);
        setProfile(newProf);
      }
    } catch (e) {
      console.error("Failed to fetch profile", e);
    }
  };

  useEffect(() => {
    let unsubscribeDoc: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await fetchProfile(currentUser.uid);
        
        // Listen to live updates on user profile for real-time credit & plan balance changes
        try {
          const userDocRef = doc(db, "users", currentUser.uid);
          unsubscribeDoc = onSnapshot(userDocRef, (snap) => {
            if (snap.exists()) {
              const data = snap.data() as UserProfile;
              const plan = data.plan || "free";
              const planConfig = getPlanConfig(plan);
              const creditsTotal = data.creditsTotal !== undefined ? data.creditsTotal : planConfig.creditsPerMonth;
              const creditsUsed = data.creditsUsed || 0;
              const creditsRemaining = data.creditsRemaining !== undefined ? data.creditsRemaining : Math.max(0, creditsTotal - creditsUsed);

              setProfile({
                ...data,
                plan,
                subscriptionStatus: data.subscriptionStatus || "active",
                creditsTotal,
                creditsUsed,
                creditsRemaining,
              });
            }
          });
        } catch (e) {
          console.error("Failed to bind user snapshot listener", e);
        }
      } else {
        if (unsubscribeDoc) {
          unsubscribeDoc();
          unsubscribeDoc = null;
        }
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  const login = async (email: string, pass: string) => {
    const u = await authService.login(email, pass);
    await fetchProfile(u.uid);
    return u;
  };

  const register = async (email: string, pass: string, name: string) => {
    const u = await authService.register(email, pass, name);
    await fetchProfile(u.uid);
    return u;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    await authService.resetPassword(email);
  };

  const signInWithGoogle = async () => {
    const u = await authService.signInWithGoogle();
    await fetchProfile(u.uid);
    return u;
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.uid);
    }
  };

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (user) {
      await dbService.updateUserProfile(user.uid, data);
      await fetchProfile(user.uid);
    }
  };

  const deductCredits = async (
    operation: CreditOperationType | string,
    websiteId?: string,
    websiteDomain?: string,
    details?: string
  ) => {
    if (!user) {
      return { success: false, error: "Authentication required", remainingCredits: 0 };
    }
    const res = await dbService.deductCredits({
      userId: user.uid,
      userEmail: user.email || profile?.email,
      operation,
      websiteId,
      websiteDomain,
      details,
    });
    if (res.success && profile) {
      setProfile((prev) => prev ? { ...prev, creditsRemaining: res.remainingCredits, creditsUsed: (prev.creditsUsed || 0) + res.creditsUsed } : null);
    }
    return res;
  };

  const hasCreditsFor = (operation: CreditOperationType | string): boolean => {
    const cost = getOperationCost(operation);
    const available = profile?.creditsRemaining ?? 10;
    return available >= cost;
  };

  const updateSubscription = async (
    plan: SubscriptionPlanType,
    status: SubscriptionStatus,
    renewalDate?: string,
    subscriptionId?: string,
    customerId?: string
  ): Promise<UserProfile | null> => {
    if (!user) return null;
    const updated = await dbService.updateSubscription({
      userId: user.uid,
      plan,
      subscriptionStatus: status,
      renewalDate,
      subscriptionId,
      customerId,
    });
    setProfile(updated);
    return updated;
  };

  const freeDefault = getPlanConfig("free");
  const creditsRemaining = profile?.creditsRemaining !== undefined ? profile.creditsRemaining : freeDefault.creditsPerMonth;
  const creditsTotal = profile?.creditsTotal !== undefined ? profile.creditsTotal : freeDefault.creditsPerMonth;
  const creditsUsed = profile?.creditsUsed !== undefined ? profile.creditsUsed : 0;
  const subscriptionStatus: SubscriptionStatus = profile?.subscriptionStatus || "active";
  const isAdmin = isEmailOrRoleAdmin(user, profile);
  const isSuspended = Boolean(profile?.isSuspended === true);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        isSuspended,
        creditsRemaining,
        creditsTotal,
        creditsUsed,
        subscriptionStatus,
        login,
        register,
        logout,
        resetPassword,
        signInWithGoogle,
        refreshProfile,
        updateProfileData,
        deductCredits,
        hasCreditsFor,
        updateSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
