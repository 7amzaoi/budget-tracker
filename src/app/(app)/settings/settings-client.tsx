"use client";

import { useState } from "react";
import {
  User, Lock, Bell, Palette, DollarSign, Globe, Shield, CreditCard,
  Smartphone, ChevronRight, Check, Save, ArrowRight,
  Settings as SettingsIcon, HelpCircle, MoreVertical,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TopBar } from "@/components/layout/topbar";
import { cn } from "@/lib/utils";
import type { Database } from "@/lib/supabase/types";

type Account = Database["public"]["Tables"]["accounts"]["Row"];

interface SettingsClientProps {
  user: {
    id: string;
    email: string;
    full_name: string;
    avatar_url: string | null;
    currency: string;
  };
  accounts: Account[];
}

const settingsTabs = [
  { id: "profile", label: "Profile Settings", desc: "Manage your personal information", icon: User },
  { id: "account", label: "Account Settings", desc: "Update account preferences", icon: SettingsIcon },
  { id: "security", label: "Security", desc: "Password and authentication", icon: Lock },
  { id: "notifications", label: "Notifications", desc: "Manage notification preferences", icon: Bell },
  { id: "appearance", label: "Appearance", desc: "Customize appearance", icon: Palette },
  { id: "currency", label: "Currency", desc: "Choose your currency", icon: DollarSign },
  { id: "language", label: "Language", desc: "Select your language", icon: Globe },
  { id: "privacy", label: "Privacy", desc: "Manage your privacy", icon: Shield },
  { id: "connected", label: "Connected Accounts", desc: "Manage bank connections", icon: CreditCard },
  { id: "subscription", label: "Subscription", desc: "Manage your plan", icon: Smartphone },
];

export function SettingsClient({ user, accounts }: SettingsClientProps) {
  const [activeTab, setActiveTab] = useState("profile");
  const [name, setName] = useState(user.full_name);
  const [email] = useState(user.email);
  const [phone, setPhone] = useState("+1 (555) 123-4567");
  const [location, setLocation] = useState("New York, USA");

  // Notification states
  const [emailNotif, setEmailNotif] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState(true);
  const [spendingAlerts, setSpendingAlerts] = useState(true);
  const [goalUpdates, setGoalUpdates] = useState(true);

  const initials = name
    ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <div className="min-h-screen">
      <TopBar
        title="Settings"
        subtitle="Manage your preferences and account settings"
        showAddTransaction={false}
      />

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr_320px] gap-6">
          {/* Left: Settings Navigation */}
          <div className="space-y-1">
            {settingsTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-start gap-3 w-full rounded-lg px-3 py-2.5 text-start transition-colors",
                  activeTab === tab.id
                    ? "bg-[var(--accent)] text-[var(--primary)] border-s-[3px] border-[var(--primary)] -ms-px"
                    : "text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
                )}
              >
                <tab.icon className={cn("h-[18px] w-[18px] mt-0.5 shrink-0", activeTab === tab.id ? "text-[var(--primary)]" : "text-[var(--text-muted)]")} strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-medium">{tab.label}</p>
                  <p className="text-xs text-[var(--text-muted)]">{tab.desc}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Center: Main Content */}
          <div className="space-y-6">
            {/* Profile Information */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-5">Profile Information</h2>

              <div className="flex items-start gap-6 mb-6">
                <div className="relative">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={user.avatar_url || undefined} />
                    <AvatarFallback className="bg-[var(--primary)] text-white text-xl font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </div>

                <div className="flex-1 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      readOnly
                      className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--secondary)] px-3 text-sm text-[var(--text-muted)] cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Location</label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
                  >
                    <option>New York, USA</option>
                    <option>London, UK</option>
                    <option>Dubai, UAE</option>
                    <option>Amman, Jordan</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button className="flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-5 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors">
                  <Save className="h-4 w-4" />
                  Save Changes
                </button>
              </div>
            </div>

            {/* Preferences */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-5">Preferences</h2>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Currency</label>
                  <select className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]">
                    <option>USD - US Dollar</option>
                    <option>EUR - Euro</option>
                    <option>GBP - British Pound</option>
                    <option>JOD - Jordanian Dinar</option>
                    <option>AED - UAE Dirham</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Language</label>
                  <select className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]">
                    <option>English</option>
                    <option>Arabic</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Appearance</label>
                  <select className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]">
                    <option>Light Mode</option>
                    <option>Dark Mode</option>
                    <option>System</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Custom accent color</label>
                  <select className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]">
                    <option>Purple</option>
                    <option>Blue</option>
                    <option>Green</option>
                    <option>Red</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Date Format</label>
                  <select className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]">
                    <option>May 31, 2025</option>
                    <option>31/05/2025</option>
                    <option>2025-05-31</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Time Format</label>
                  <select className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]">
                    <option>12-Hour (AM/PM)</option>
                    <option>24-Hour</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button className="flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-5 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors">
                  Save Preferences
                </button>
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-5">Notification Preferences</h2>

              <div className="space-y-5">
                {[
                  { label: "Email Notifications", desc: "Receive updates and important information via email", icon: Bell, value: emailNotif, set: setEmailNotif },
                  { label: "Budget Alerts", desc: "Get notified when you're close to or over budget", icon: DollarSign, value: budgetAlerts, set: setBudgetAlerts },
                  { label: "Spending Alerts", desc: "Receive alerts for large or unusual transactions", icon: CreditCard, value: spendingAlerts, set: setSpendingAlerts },
                  { label: "Goal Updates", desc: "Get updates on your financial goals progress", icon: Shield, value: goalUpdates, set: setGoalUpdates },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]">
                        <item.icon className="h-4 w-4 text-[var(--primary)]" strokeWidth={1.75} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
                        <p className="text-xs text-[var(--text-muted)]">{item.desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => item.set(!item.value)}
                      className={cn(
                        "relative h-6 w-11 rounded-full transition-colors duration-200",
                        item.value ? "bg-[var(--primary)]" : "bg-[var(--border)]"
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-200 shadow-sm",
                          item.value ? "translate-x-[22px]" : "translate-x-0.5"
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end mt-5">
                <button className="flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-5 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors">
                  Save Notification Settings
                </button>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Security */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">Security</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Lock className="h-4 w-4 text-[var(--text-muted)]" />
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">Password</p>
                      <p className="text-xs text-[var(--text-muted)]">Last changed 30 days ago</p>
                    </div>
                  </div>
                  <button className="text-xs font-medium border border-[var(--border)] rounded-lg px-3 py-1.5 text-[var(--text-secondary)] hover:bg-[var(--secondary)]">
                    Change
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Shield className="h-4 w-4 text-[var(--text-muted)]" />
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">Two-Factor Authentication</p>
                      <p className="text-xs text-[var(--text-muted)]">Add an extra layer of security</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[var(--income)] border border-[var(--income)]/20 rounded-lg px-2.5 py-1">Enabled</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-4 w-4 text-[var(--text-muted)]" />
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">Active Sessions</p>
                      <p className="text-xs text-[var(--text-muted)]">Manage your active sessions</p>
                    </div>
                  </div>
                  <button className="text-xs font-medium border border-[var(--border)] rounded-lg px-3 py-1.5 text-[var(--text-secondary)] hover:bg-[var(--secondary)]">
                    Manage
                  </button>
                </div>
              </div>
            </div>

            {/* Connected Accounts */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Connected Accounts</h3>
                <button className="text-xs font-medium text-[var(--primary)] hover:underline">View all</button>
              </div>
              <div className="space-y-3">
                {accounts.map((acc) => (
                  <div key={acc.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--secondary)]">
                        <CreditCard className="h-5 w-5 text-[var(--text-secondary)]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">{acc.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">{acc.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[var(--income)] border border-[var(--income)]/20 rounded-full px-2.5 py-0.5">Connected</span>
                      <button className="text-[var(--text-muted)]">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button className="mt-4 w-full flex items-center justify-center gap-1.5 h-9 rounded-lg border border-dashed border-[var(--primary)]/30 text-[var(--primary)] text-sm font-medium hover:bg-[var(--accent)] transition-colors">
                + Connect New Account
              </button>
            </div>

            {/* Subscription */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Subscription</h3>
                <span className="text-xs font-medium bg-[var(--primary)] text-white rounded-full px-2.5 py-0.5">Premium Plan</span>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]">
                  <Shield className="h-5 w-5 text-[var(--primary)]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Premium Plan</p>
                  <p className="text-xs text-[var(--text-muted)]">$9.99 / month</p>
                  <p className="text-xs text-[var(--text-muted)]">Next billing date: June 15, 2025</p>
                </div>
              </div>

              <button className="w-full h-9 rounded-lg border border-[var(--primary)] text-[var(--primary)] text-sm font-medium hover:bg-[var(--accent)] transition-colors mb-4">
                Manage Subscription
              </button>

              <div className="grid grid-cols-2 gap-2">
                {["Unlimited transactions", "Export reports", "Advanced analytics", "Priority support", "Custom budget categories", "Goal tracking"].map((feat) => (
                  <div key={feat} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    <Check className="h-3.5 w-3.5 text-[var(--income)]" />
                    {feat}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
