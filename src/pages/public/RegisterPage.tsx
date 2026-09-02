import React, { useState } from "react";
import { PublicPage } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { Mail, Lock, User, Sparkles, ArrowRight, CheckCircle2, AlertCircle, LogIn } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";

interface RegisterPageProps {
  onNavigate: (page: PublicPage | "dashboard") => void;
}

export function RegisterPage({ onNavigate }: RegisterPageProps) {
  const { register, signInWithGoogle } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<{ message: string; showLoginPrompt?: boolean } | null>(null);

  const parseRegisterError = (err: any) => {
    const code = err?.code || "";
    const msg = String(err?.message || "");

    if (code === "auth/email-already-in-use" || msg.includes("auth/email-already-in-use")) {
      return {
        message: "An account with this email already exists. Would you like to log in instead?",
        showLoginPrompt: true,
      };
    }
    if (code === "auth/invalid-email" || msg.includes("auth/invalid-email")) {
      return { message: "Please provide a valid email address.", showLoginPrompt: false };
    }
    if (code === "auth/weak-password" || msg.includes("auth/weak-password")) {
      return { message: "Password must be at least 6 characters long.", showLoginPrompt: false };
    }
    if (code === "auth/popup-closed-by-user") {
      return { message: "", showLoginPrompt: false };
    }

    const cleaned = msg.replace(/^Firebase:\s*Error\s*\(([^)]+)\)\.?/i, "$1").trim();
    return { message: cleaned || "Failed to create account. Please try again.", showLoginPrompt: false };
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) {
      setError({ message: "Please fill in all required fields.", showLoginPrompt: false });
      return;
    }
    if (password.length < 6) {
      setError({ message: "Password must be at least 6 characters.", showLoginPrompt: false });
      return;
    }
    setError(null);
    setLoading(true);

    try {
      await register(email, password, name);
      onNavigate("dashboard");
    } catch (err: any) {
      console.error("Registration failed:", err);
      const parsed = parseRegisterError(err);
      if (parsed.message) {
        setError(parsed);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      onNavigate("dashboard");
    } catch (err: any) {
      console.error("Google registration failed:", err);
      const parsed = parseRegisterError(err);
      if (parsed.message) {
        setError(parsed);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="py-16 px-4 sm:px-6 flex items-center justify-center min-h-[calc(100vh-8rem)]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/20 mb-2">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Create Your Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Start auditing and optimizing your brand across all AI search engines
          </p>
        </div>

        <Card className="p-6 sm:p-8 space-y-5">
          {error && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/25 rounded-xl text-rose-300 text-xs space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error.message}</span>
              </div>
              {error.showLoginPrompt && (
                <div className="pt-1 flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="w-full text-xs text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/20"
                    onClick={() => onNavigate("login")}
                    icon={<LogIn className="w-3.5 h-3.5" />}
                  >
                    Go to Login Screen
                  </Button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              id="register-name"
              label="Full Name / Brand Name"
              placeholder="Alex Morgan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={<User className="w-4 h-4" />}
              required
            />

            <Input
              id="register-email"
              label="Work Email Address"
              type="email"
              placeholder="alex@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-4 h-4" />}
              required
            />

            <Input
              id="register-password"
              label="Password"
              type="password"
              placeholder="•••••••• (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="w-4 h-4" />}
              required
            />

            <div className="text-[11px] text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Instant Firestore user profile & multi-site management</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Access to Gemini 2.5 Flash live website audits</span>
              </div>
            </div>

            <Button
              id="register-submit-btn"
              type="submit"
              variant="glow"
              size="md"
              className="w-full mt-2"
              loading={loading}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Create Free Account
            </Button>
          </form>

          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-slate-800 w-full" />
            <span className="bg-slate-900 px-3 text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
              Or sign up with
            </span>
          </div>

          <Button
            id="google-signup-btn"
            type="button"
            variant="secondary"
            size="md"
            className="w-full"
            onClick={handleGoogleSignIn}
            loading={googleLoading}
          >
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            Google Account
          </Button>

          <p className="text-center text-xs text-slate-400 pt-2">
            Already have an account?{" "}
            <button
              onClick={() => onNavigate("login")}
              className="text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
            >
              Log in
            </button>
          </p>
        </Card>
      </div>
    </div>
  );
}
