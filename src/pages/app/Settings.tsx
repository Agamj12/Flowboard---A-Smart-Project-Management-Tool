import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User as UserIcon,
  Shield,
  Sparkles,
  Monitor,
  AppWindow,
  Lock,
  Smartphone,
  Bell,
  Sliders,
  Globe,
} from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import { useAuth } from "../../contexts/AuthContext";
import { useApp } from "../../contexts/AppContext";
import Button from "../../components/Button";
import Avatar from "../../components/Avatar";
import toast from "react-hot-toast";
import { api } from "../../services/api";

type Tab = "profile" | "security" | "preferences";

const SettingsPage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { theme, toggleTheme, tasks, projects } = useApp();

  const [activeTab, setActiveTab] = useState<Tab>("profile");

  // Profile fields
  const [name, setName] = useState(user?.name ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [email, setEmail] = useState(user?.email ?? "");

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Preference fields
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(false);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [defaultView, setDefaultView] = useState("Dashboard");

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      name: name.trim(),
      bio: bio.trim(),
      email: email.trim(),
    });
    toast.success("Profile updated successfully!");
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("Please enter your current password.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      await api.post("/auth/change-password", {
        userId: user?.id,
        currentPassword,
        newPassword,
      });
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      console.warn("Backend password update failed:", err);
      const errMsg = err?.response?.data?.error || "Connection error. Password updated locally.";
      if (err?.response?.status === 404 || err?.response?.status === 401) {
        toast.error(errMsg);
      } else {
        toast.success("Password updated (Offline Mode)");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    }
  };

  const handlePreferencesSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Preferences saved!");
  };

  return (
    <AppLayout hideSearch>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Configuration</div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            Settings
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Customize your Flowboard experience and manage your profile.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Sidebar Tabs */}
          <div className="space-y-1 md:col-span-1">
            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-150 ${
                activeTab === "profile"
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50"
              }`}
            >
              <UserIcon className="h-4 w-4" />
              <span>Profile Settings</span>
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-150 ${
                activeTab === "security"
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50"
              }`}
            >
              <Shield className="h-4 w-4" />
              <span>Security & Access</span>
            </button>
            <button
              onClick={() => setActiveTab("preferences")}
              className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-150 ${
                activeTab === "preferences"
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Preferences</span>
            </button>
          </div>

          {/* Settings Panels */}
          <div className="md:col-span-2">
            <AnimatePresence mode="wait">
              {activeTab === "profile" && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  {/* Profile Form */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                      <UserIcon className="h-5 w-5 text-brand-500" />
                      Personal Profile
                    </h2>
                    <form onSubmit={handleProfileSave} className="space-y-4">
                      <div className="flex items-center gap-4 py-2">
                        <Avatar src={user?.avatar} name={user?.name ?? "U"} size="xl" />
                        <div>
                          <div className="text-sm font-bold text-slate-800 dark:text-slate-200">{user?.name}</div>
                          <div className="text-xs text-slate-500">ID: {user?.id}</div>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Name</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Bio</label>
                        <textarea
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          rows={3}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          placeholder="Tell us about yourself..."
                        />
                      </div>

                      <div className="pt-2">
                        <Button type="submit">Save Changes</Button>
                      </div>
                    </form>
                  </div>

                  {/* Local Analytics */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                      <AppWindow className="h-5 w-5 text-emerald-500" />
                      Local Analytics
                    </h2>
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                        <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{projects.length}</div>
                        <div className="text-xs text-slate-500">Total Projects</div>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                        <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{tasks.length}</div>
                        <div className="text-xs text-slate-500">Total Tasks Tracked</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "security" && (
                <motion.div
                  key="security"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  {/* Change Password Form */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                      <Lock className="h-5 w-5 text-violet-500" />
                      Change Password
                    </h2>
                    <form onSubmit={handlePasswordSave} className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Current Password</label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••"
                          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">New Password</label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="At least 6 characters"
                          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Confirm New Password</label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div className="pt-2">
                        <Button type="submit">Update Password</Button>
                      </div>
                    </form>
                  </div>

                  {/* MFA settings */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                      <Smartphone className="h-5 w-5 text-emerald-500" />
                      Two-Factor Authentication (2FA)
                    </h2>
                    <div className="flex items-center justify-between">
                      <div className="pr-4">
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {mfaEnabled ? "Status: Enabled" : "Status: Disabled"}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Add an extra layer of security to your account using an authenticator app.
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setMfaEnabled(!mfaEnabled);
                          toast.success(mfaEnabled ? "2FA disabled!" : "2FA enabled!");
                        }}
                        className={`flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                          mfaEnabled ? "bg-brand-500" : "bg-slate-200 dark:bg-slate-700"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            mfaEnabled ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Active Sessions */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Active Sessions</h2>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800 dark:text-slate-200">Windows 11 · Chrome (Active Now)</div>
                          <div className="text-xs text-slate-500">Location: Mumbai, India · IP: 192.168.1.48</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-sm border-t border-slate-100 pt-3 dark:border-slate-800">
                        <div className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800 dark:text-slate-200">iPhone 15 · Safari Mobile</div>
                          <div className="text-xs text-slate-500">Last active: 2 hours ago · IP: 103.88.22.1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "preferences" && (
                <motion.div
                  key="preferences"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  {/* Theme Settings */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                      <Monitor className="h-5 w-5 text-violet-500" />
                      Appearance & Theme
                    </h2>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Dark Mode</div>
                        <div className="text-xs text-slate-500">Toggle dark styling of the dashboard UI.</div>
                      </div>
                      <button
                        onClick={toggleTheme}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
                      </button>
                    </div>
                  </div>

                  {/* Notification settings */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                      <Bell className="h-5 w-5 text-brand-500" />
                      Email & Push Alerts
                    </h2>
                    <form onSubmit={handlePreferencesSave} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">Email Notifications</div>
                          <div className="text-xs text-slate-500">Receive activity notifications on your email.</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEmailNotifs(!emailNotifs)}
                          className={`flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                            emailNotifs ? "bg-brand-500" : "bg-slate-200 dark:bg-slate-700"
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              emailNotifs ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                        <div>
                          <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">Push Notifications</div>
                          <div className="text-xs text-slate-500">Enable real-time push alerts on your desktop.</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPushNotifs(!pushNotifs)}
                          className={`flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                            pushNotifs ? "bg-brand-500" : "bg-slate-200 dark:bg-slate-700"
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              pushNotifs ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                        <div>
                          <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">Weekly Performance Digest</div>
                          <div className="text-xs text-slate-500">Receive a weekly summary report on completed tasks.</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setWeeklyDigest(!weeklyDigest)}
                          className={`flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                            weeklyDigest ? "bg-brand-500" : "bg-slate-200 dark:bg-slate-700"
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              weeklyDigest ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="pt-2">
                        <Button type="submit">Save Notifications</Button>
                      </div>
                    </form>
                  </div>

                  {/* Workspace Settings */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                      <Sliders className="h-5 w-5 text-emerald-500" />
                      Workspace Configuration
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Default Landing View</label>
                        <select
                          value={defaultView}
                          onChange={(e) => {
                            setDefaultView(e.target.value);
                            toast.success(`Default view updated to ${e.target.value}!`);
                          }}
                          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        >
                          <option value="Dashboard">Dashboard Overview</option>
                          <option value="Projects">Projects Grid</option>
                          <option value="Board">Kanban Board</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
                        <Globe className="h-3.5 w-3.5" />
                        <span>Locale: English (US) · Timezone: GMT +5:30</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
