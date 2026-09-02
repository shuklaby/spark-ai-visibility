import React, { useState, useEffect } from "react";
import { PublicPage, DashboardPage } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  Mail, 
  ArrowRight, 
  AlertCircle, 
  LogOut, 
  KeyRound, 
  LayoutDashboard, 
  ArrowLeft,
  CheckCircle2
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";

interface AdminLoginPageProps {
  onNavigatePublic: (page: PublicPage | "dashboard") => void;
  onNavigateAdminDashboard: () => void;
}

export function AdminLoginPage({
  onNavigatePublic,
  onNavigateAdminDashboard,
}: AdminLoginPageProps) {
  const { user, profile, isAdmin, login, logout } = useAuth();
  const [email, setEmail] = useState("admin@sparkgentech.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If user is already authenticated as an authorized administrator
  const isCurrentlyAdmin = user && isAdmin;

  const parseAuthError = (err: any): string => {
    const code = err?.code || "";
    const msg = String(err?.message || "");

    if (
      code === "auth/invalid-credential" ||
      msg.includes("auth/invalid-credential") ||
      code === "auth/user-not-found" ||
      msg.includes("auth/user-not-found") ||
      code === "auth/wrong-password" ||
      msg.includes("auth/wrong-password")
    ) {
      return "Invalid admin credentials. Please verify your administrative email and password.";
    }
    if (code === "auth/invalid-email" || msg.includes("auth/invalid-email")) {
      return "Please enter a valid administrative email address.";
    }
    if (code === "auth/too-many-requests" || msg.includes("auth/too-many-requests")) {
      return "Access temporarily blocked due to repeated failed attempts. Please wait a few minutes before trying again.";
    }
    if (code === "auth/user-disabled" || msg.includes("auth/user-disabled")) {
      return "This administrator account has been disabled. Contact system support.";
    }
    const cleaned = msg.replace(/^Firebase:\s*Error\s*\(([^)]+)\)\.?/i, "$1").trim();
    return cleaned || "Authentication failed. Please verify your credentials.";
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Please provide both admin email and password.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const loggedUser = await login(email.trim(), password);
      
      const adminEmailList = [
        "shukla.by@gmail.com",
        "admin@spark.ai",
        "support@spark.ai",
        "admin@sparkvisibility.ai",
        "admin@sparkgentech.com"
      ];

      const isAuthorizedEmail = loggedUser.email && adminEmailList.includes(loggedUser.email.toLowerCase());
      
      if (isAuthorizedEmail || profile?.role === "admin" || profile?.isAdmin === true) {
        // Successful admin login -> navigate to /admin/dashboard
        onNavigateAdminDashboard();
      } else {
        // Logged in user is not an admin
        setError(`Access Denied: Account ${loggedUser.email} does not possess administrative privileges.`);
      }
    } catch (err: any) {
      console.error("Admin login error:", err);
      setError(parseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLogoutLoading(true);
    setError(null);
    try {
      await logout();
      setPassword("");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setLogoutLoading(false);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 flex items-center justify-center min-h-[calc(100vh-8rem)]">
      <div className="w-full max-w-md space-y-6">
        {/* Brand & Security Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mb-2 shadow-lg shadow-amber-500/5 ring-1 ring-amber-500/20">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div className="inline-block">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20 tracking-wide uppercase">
              Admin Portal
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Administrator Login
          </h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Authorized access only. Sign in with administrative credentials to manage Spark AI Visibility operations.
          </p>
        </div>

        {/* If already logged in as Admin */}
        {isCurrentlyAdmin ? (
          <Card className="p-6 border-amber-500/30 bg-slate-900/90 backdrop-blur-xl shadow-2xl space-y-5">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-emerald-300">
                  Authenticated Administrator
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  You are currently authenticated as <span className="font-mono font-medium text-white">{user?.email}</span> with full administrative permissions.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <Button
                id="admin-dashboard-btn"
                variant="primary"
                className="w-full justify-center !bg-gradient-to-r !from-amber-500 !to-indigo-600 hover:!from-amber-600 hover:!to-indigo-700 !text-white !font-semibold !shadow-lg !shadow-amber-500/20"
                onClick={onNavigateAdminDashboard}
                icon={<LayoutDashboard className="w-4 h-4" />}
              >
                Open Admin Dashboard
              </Button>

              <Button
                id="admin-logout-btn"
                variant="outline"
                className="w-full justify-center text-slate-300 border-slate-700 hover:bg-slate-800"
                onClick={handleLogout}
                disabled={logoutLoading}
                icon={<LogOut className="w-4 h-4 text-slate-400" />}
              >
                {logoutLoading ? "Signing out..." : "Log Out Administrator"}
              </Button>
            </div>
          </Card>
        ) : user && !isAdmin ? (
          /* Logged in as regular customer account */
          <Card className="p-6 border-amber-500/20 bg-slate-900/90 backdrop-blur-xl shadow-2xl space-y-5">
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-amber-300">
                  Non-Admin Session Active
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                  You are signed in as a customer account (<span className="font-mono text-white">{user.email}</span>). Administrative privileges are required to access the admin portal.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <Button
                id="admin-switch-account-logout-btn"
                variant="primary"
                className="w-full justify-center !bg-amber-600 hover:!bg-amber-700 text-white font-medium"
                onClick={handleLogout}
                disabled={logoutLoading}
                icon={<LogOut className="w-4 h-4" />}
              >
                {logoutLoading ? "Logging out..." : "Log Out & Sign In as Admin"}
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-center text-slate-400 hover:text-white"
                onClick={() => onNavigatePublic("dashboard")}
              >
                Return to Seller Dashboard
              </Button>
            </div>
          </Card>
        ) : (
          /* Standard Admin Login Form */
          <Card className="p-6 sm:p-8 border-white/10 bg-slate-900/90 backdrop-blur-xl shadow-2xl space-y-6">
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <div className="flex-1 leading-relaxed">
                  {error}
                </div>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Admin Email</span>
                  <span className="text-[10px] text-amber-400/80 font-normal">sparkgentech.com</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="admin-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@sparkgentech.com"
                    required
                    className="pl-10 text-xs font-mono bg-slate-950/60 border-white/10 focus:border-amber-500 focus:ring-amber-500/20 text-white placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Admin Password</span>
                  <span className="text-[10px] text-slate-500">Firebase Auth</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="admin-password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="pl-10 text-xs bg-slate-950/60 border-white/10 focus:border-amber-500 focus:ring-amber-500/20 text-white placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  id="admin-submit-login-btn"
                  type="submit"
                  variant="primary"
                  className="w-full justify-center !bg-gradient-to-r !from-amber-500 !to-indigo-600 hover:!from-amber-600 hover:!to-indigo-700 !text-white !font-semibold !shadow-lg !shadow-amber-500/20 py-2.5"
                  disabled={loading}
                  icon={loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <KeyRound className="w-4 h-4" />}
                >
                  {loading ? "Authenticating Admin..." : "Sign In to Admin Portal"}
                </Button>
              </div>
            </form>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
              <button
                type="button"
                id="admin-to-seller-login-btn"
                onClick={() => onNavigatePublic("login")}
                className="hover:text-white transition-colors flex items-center gap-1.5 text-[11px] cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                Customer / Seller Login
              </button>
              <button
                type="button"
                id="admin-to-home-btn"
                onClick={() => onNavigatePublic("home")}
                className="hover:text-white transition-colors text-[11px] cursor-pointer"
              >
                Public Homepage
              </button>
            </div>
          </Card>
        )}

        {/* Security Notice Footer */}
        <div className="text-center">
          <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400/70" />
            Protected by Spark Enterprise Security & Firebase Authentication
          </p>
        </div>
      </div>
    </div>
  );
}
