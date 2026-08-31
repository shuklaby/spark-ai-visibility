import React, { useState } from "react";
import { DashboardPage } from "../../types";
import { useAuth } from "../../context/AuthContext";
import {
  Settings,
  User,
  Mail,
  Bell,
  KeyRound,
  Shield,
  Save,
  Check,
  Building,
  AlertTriangle
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Badge } from "../../components/ui/Badge";

export function SettingsPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { user, profile, updateProfileData, logout } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || user?.displayName || "");
  const [company, setCompany] = useState(profile?.company || "");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfileData({
        displayName,
        company,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Account & Workspace Settings
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your profile, team notifications, and generative crawler preferences.
          </p>
        </div>

        <Badge variant="cyan" size="md">
          <Shield className="w-3.5 h-3.5 mr-1" /> Verified Account
        </Badge>
      </div>

      {savedSuccess && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
          <Check className="w-4 h-4" /> Profile changes successfully saved to Firestore.
        </div>
      )}

      {/* Profile Form */}
      <Card className="space-y-5">
        <CardHeader
          title="User Profile"
          subtitle="Your personal identification across the Spark AI Visibility suite"
        />

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="settings-name"
              label="Full Name / Display Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              icon={<User className="w-4 h-4" />}
            />

            <Input
              id="settings-company"
              label="Company / Agency Name"
              placeholder="e.g. Acme Media Corp"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              icon={<Building className="w-4 h-4" />}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">
              Email Address
            </label>
            <input
              type="text"
              disabled
              value={user?.email || ""}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-400 cursor-not-allowed"
            />
            <p className="text-[10px] text-slate-500">Firebase Authentication primary email</p>
          </div>

          <div className="pt-2">
            <Button
              id="save-settings-btn"
              type="submit"
              variant="glow"
              size="md"
              loading={saving}
              icon={<Save className="w-4 h-4" />}
            >
              Save Profile Changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Notifications Preferences */}
      <Card className="space-y-4">
        <CardHeader
          title="AI Search Engine Alert Preferences"
          subtitle="Configure when Spark AI notifies you about citation fluctuations"
        />

        <div className="space-y-3 text-xs">
          <label className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800 cursor-pointer">
            <div className="space-y-0.5">
              <span className="font-semibold text-white">Weekly AI Visibility Digest</span>
              <p className="text-slate-400 text-[11px]">Receive summary reports on AEO/GEO score progression every Monday</p>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800 cursor-pointer">
            <div className="space-y-0.5">
              <span className="font-semibold text-white">Instant Competitor Footnote Alerts</span>
              <p className="text-slate-400 text-[11px]">Notify when a competitor overtakes your position in Perplexity or Google AI Overviews</p>
            </div>
            <input
              type="checkbox"
              defaultChecked
              className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
            />
          </label>
        </div>
      </Card>

      {/* Account Session Actions */}
      <Card className="space-y-4 border-rose-500/20 bg-rose-950/10">
        <CardHeader
          title={<span className="text-rose-400 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Account Session</span>}
          subtitle="Sign out or manage active credentials"
        />

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-white">Active Session</p>
            <p className="text-[11px] text-slate-400">Authenticated via Firebase Authentication</p>
          </div>
          <Button
            id="settings-logout-btn"
            variant="danger"
            size="sm"
            onClick={logout}
          >
            Sign Out
          </Button>
        </div>
      </Card>
    </div>
  );
}
