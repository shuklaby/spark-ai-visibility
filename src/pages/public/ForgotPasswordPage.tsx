import React, { useState } from "react";
import { PublicPage } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { Mail, Sparkles, ArrowLeft, CheckCircle2, KeyRound } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";

export function ForgotPasswordPage({ onNavigate }: { onNavigate: (page: PublicPage) => void }) {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address");
      return;
    }
    setError("");
    setLoading(true);

    try {
      await resetPassword(email);
      setSubmitted(true);
    } catch (err: any) {
      console.error(err);
      const code = err?.code || "";
      const msg = String(err?.message || "");
      if (code === "auth/user-not-found" || msg.includes("auth/user-not-found") || code === "auth/invalid-credential") {
        setError("No account found with this email address. Please check your spelling or sign up.");
      } else if (code === "auth/invalid-email" || msg.includes("auth/invalid-email")) {
        setError("Please enter a valid email address.");
      } else {
        const cleaned = msg.replace(/^Firebase:\s*Error\s*\(([^)]+)\)\.?/i, "$1").trim();
        setError(cleaned || "Failed to send reset email. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-16 px-4 sm:px-6 flex items-center justify-center min-h-[calc(100vh-8rem)]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 mb-2">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Reset Your Password
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Enter your email and we'll send a password recovery link
          </p>
        </div>

        <Card className="p-6 sm:p-8 space-y-5">
          {submitted ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Reset Link Sent</h3>
              <p className="text-xs text-slate-300">
                Check your inbox for <span className="font-semibold text-white">{email}</span>. Click the link inside to set a new password.
              </p>
              <Button
                variant="secondary"
                size="md"
                className="w-full"
                onClick={() => onNavigate("login")}
              >
                Return to Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-300 text-xs">
                  {error}
                </div>
              )}

              <Input
                id="reset-email-input"
                label="Email Address"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
                required
              />

              <Button
                id="reset-submit-btn"
                type="submit"
                variant="glow"
                size="md"
                className="w-full"
                loading={loading}
              >
                Send Recovery Instructions
              </Button>

              <button
                type="button"
                onClick={() => onNavigate("login")}
                className="w-full flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white pt-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
