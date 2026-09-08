"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  User, Lock, Bell, Palette, DollarSign, Globe, Shield, CreditCard,
  Smartphone, Check, Save,
  MoreVertical,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TopBar } from "@/components/layout/topbar";
import { ChangePasswordDialog } from "@/components/settings/change-password-dialog";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n/locale-context";
import { useCurrency } from "@/lib/i18n/currency-context";
import { ACCENTS, applyAccent, getStoredAccent } from "@/lib/theme-accent";
import type { TranslationKey } from "@/lib/i18n/dictionaries";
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
    language: "en" | "ar";
    theme: "light" | "dark" | "system";
    date_format: string;
    time_format: "12h" | "24h";
  };
  notifPrefs: {
    email_notifications: boolean;
    budget_alerts: boolean;
    spending_alerts: boolean;
    goal_updates: boolean;
  };
  accounts: Account[];
}

// Each tab scrolls to a real section on the page (by target id).
const settingsTabs: { id: string; target: string; labelKey: TranslationKey; descKey: TranslationKey; icon: typeof User }[] = [
  { id: "profile", target: "sec-profile", labelKey: "settings.navProfile", descKey: "settings.navProfileDesc", icon: User },
  { id: "appearance", target: "sec-preferences", labelKey: "settings.navAppearance", descKey: "settings.navAppearanceDesc", icon: Palette },
  { id: "currency", target: "sec-preferences", labelKey: "settings.navCurrency", descKey: "settings.navCurrencyDesc", icon: DollarSign },
  { id: "language", target: "sec-preferences", labelKey: "settings.navLanguage", descKey: "settings.navLanguageDesc", icon: Globe },
  { id: "notifications", target: "sec-notifications", labelKey: "settings.navNotifications", descKey: "settings.navNotificationsDesc", icon: Bell },
  { id: "security", target: "sec-security", labelKey: "settings.navSecurity", descKey: "settings.navSecurityDesc", icon: Lock },
  { id: "connected", target: "sec-connected", labelKey: "settings.navConnected", descKey: "settings.navConnectedDesc", icon: CreditCard },
  { id: "subscription", target: "sec-subscription", labelKey: "settings.navSubscription", descKey: "settings.navSubscriptionDesc", icon: Smartphone },
];

export function SettingsClient({ user, notifPrefs, accounts }: SettingsClientProps) {
  const { t, setLocale } = useLocale();
  const { setCurrency: applyCurrency } = useCurrency();
  const { setTheme } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const supabase = createClient();
  const [activeTab, setActiveTab] = useState("profile");
  const [pwOpen, setPwOpen] = useState(false);

  // Profile
  const [name, setName] = useState(user.full_name);
  const [email] = useState(user.email);
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Accent color (client-only preference)
  const [accent, setAccent] = useState("purple");
  useEffect(() => {
    setAccent(getStoredAccent());
  }, []);
  const handleAccentChange = (key: string) => {
    setAccent(key);
    applyAccent(key, true);
  };

  // Preferences
  const [currency, setCurrency] = useState(user.currency);
  const [language, setLanguage] = useState<"en" | "ar">(user.language);
  const [appearance, setAppearance] = useState<"light" | "dark" | "system">(user.theme);
  const [dateFormat, setDateFormat] = useState(user.date_format);
  const [timeFormat, setTimeFormat] = useState<"12h" | "24h">(user.time_format);
  const [savingPrefs, setSavingPrefs] = useState(false);

  // Notification states
  const [emailNotif, setEmailNotif] = useState(notifPrefs.email_notifications);
  const [budgetAlerts, setBudgetAlerts] = useState(notifPrefs.budget_alerts);
  const [spendingAlerts, setSpendingAlerts] = useState(notifPrefs.spending_alerts);
  const [goalUpdates, setGoalUpdates] = useState(notifPrefs.goal_updates);
  const [savingNotif, setSavingNotif] = useState(false);

  const initials = name
    ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const { error } = await supabase.from("profiles").update({ full_name: name.trim() }).eq("id", user.id);
      if (error) throw error;
      toast(t("form.saved"));
      router.refresh();
    } catch {
      toast(t("form.error"), "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePrefs = async () => {
    setSavingPrefs(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          currency,
          language,
          theme: appearance,
          date_format: dateFormat,
          time_format: timeFormat,
        })
        .eq("id", user.id);
      if (error) throw error;
      // Apply live
      setLocale(language);
      setTheme(appearance);
      applyCurrency(currency);
      toast(t("form.saved"));
      router.refresh();
    } catch {
      toast(t("form.error"), "error");
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleSaveNotif = async () => {
    setSavingNotif(true);
    try {
      const { error } = await supabase.from("notification_preferences").upsert({
        id: user.id,
        email_notifications: emailNotif,
        budget_alerts: budgetAlerts,
        spending_alerts: spendingAlerts,
        goal_updates: goalUpdates,
      });
      if (error) throw error;
      toast(t("form.saved"));
    } catch {
      toast(t("form.error"), "error");
    } finally {
      setSavingNotif(false);
    }
  };

  return (
    <div className="min-h-screen">
      <TopBar
        title={t("settings.title")}
        subtitle={t("settings.subtitle")}
        showAddTransaction={false}
      />

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr_320px] gap-6">
          {/* Left: Settings Navigation */}
          <div className="space-y-1">
            {settingsTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  document.getElementById(tab.target)?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className={cn(
                  "flex items-start gap-3 w-full rounded-lg px-3 py-2.5 text-start transition-colors",
                  activeTab === tab.id
                    ? "bg-[var(--accent)] text-[var(--primary)] border-s-[3px] border-[var(--primary)] -ms-px"
                    : "text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
                )}
              >
                <tab.icon className={cn("h-[18px] w-[18px] mt-0.5 shrink-0", activeTab === tab.id ? "text-[var(--primary)]" : "text-[var(--text-muted)]")} strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-medium">{t(tab.labelKey)}</p>
                  <p className="text-xs text-[var(--text-muted)]">{t(tab.descKey)}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Center: Main Content */}
          <div className="space-y-6">
            {/* Profile Information */}
            <div id="sec-profile" className="scroll-mt-20 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-5">{t("settings.profile")}</h2>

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
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">{t("settings.fullName")}</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">{t("settings.emailAddress")}</label>
                    <input
                      type="email"
                      value={email}
                      readOnly
                      className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--secondary)] px-3 text-sm text-[var(--text-muted)] cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">{t("settings.phoneNumber")}</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSaveProfile}
                  disabled={savingProfile}
                  className="press flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-5 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors disabled:opacity-60"
                >
                  {savingProfile
                    ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    : <Save className="h-4 w-4" />}
                  {t("settings.saveChanges")}
                </button>
              </div>
            </div>

            {/* Preferences */}
            <div id="sec-preferences" className="scroll-mt-20 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-5">{t("settings.preferences")}</h2>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">{t("settings.currency")}</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="JOD">JOD - Jordanian Dinar</option>
                    <option value="AED">AED - UAE Dirham</option>
                    <option value="TRY">TRY - Turkish Lira</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">{t("settings.language")}</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as "en" | "ar")}
                    className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option value="en">English</option>
                    <option value="ar">العربية</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">{t("settings.appearance")}</label>
                  <select
                    value={appearance}
                    onChange={(e) => { const v = e.target.value as "light" | "dark" | "system"; setAppearance(v); setTheme(v); }}
                    className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option value="light">{t("settings.lightMode")}</option>
                    <option value="dark">{t("settings.darkMode")}</option>
                    <option value="system">{t("settings.system")}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">{t("settings.customAccent")}</label>
                  <div className="flex items-center gap-2">
                    <select
                      value={accent}
                      onChange={(e) => handleAccentChange(e.target.value)}
                      className="h-10 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]"
                    >
                      {ACCENTS.map((a) => (
                        <option key={a.key} value={a.key}>{a.label}</option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1.5">
                      {ACCENTS.map((a) => (
                        <button
                          key={a.key}
                          type="button"
                          onClick={() => handleAccentChange(a.key)}
                          aria-label={a.label}
                          className={cn(
                            "h-7 w-7 rounded-full border-2 transition-transform hover:scale-110",
                            accent === a.key ? "border-[var(--text-primary)]" : "border-transparent"
                          )}
                          style={{ backgroundColor: a.primary }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">{t("settings.dateFormat")}</label>
                  <select
                    value={dateFormat}
                    onChange={(e) => setDateFormat(e.target.value)}
                    className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option value="MMM D, YYYY">May 31, 2025</option>
                    <option value="DD/MM/YYYY">31/05/2025</option>
                    <option value="YYYY-MM-DD">2025-05-31</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">{t("settings.timeFormat")}</label>
                  <select
                    value={timeFormat}
                    onChange={(e) => setTimeFormat(e.target.value as "12h" | "24h")}
                    className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option value="12h">12-Hour (AM/PM)</option>
                    <option value="24h">24-Hour</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSavePrefs}
                  disabled={savingPrefs}
                  className="press flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-5 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors disabled:opacity-60"
                >
                  {savingPrefs && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                  {t("settings.savePreferences")}
                </button>
              </div>
            </div>

            {/* Notification Preferences */}
            <div id="sec-notifications" className="scroll-mt-20 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-5">{t("settings.notifications")}</h2>

              <div className="space-y-5">
                {[
                  { key: "email", label: t("settings.emailNotif"), desc: t("settings.emailNotifDesc"), icon: Bell, value: emailNotif, set: setEmailNotif },
                  { key: "budget", label: t("settings.budgetAlerts"), desc: t("settings.budgetAlertsDesc"), icon: DollarSign, value: budgetAlerts, set: setBudgetAlerts },
                  { key: "spending", label: t("settings.spendingAlerts"), desc: t("settings.spendingAlertsDesc"), icon: CreditCard, value: spendingAlerts, set: setSpendingAlerts },
                  { key: "goal", label: t("settings.goalUpdates"), desc: t("settings.goalUpdatesDesc"), icon: Shield, value: goalUpdates, set: setGoalUpdates },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between">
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
                          item.value
                            ? "translate-x-[22px] rtl:-translate-x-[22px]"
                            : "translate-x-0.5 rtl:-translate-x-0.5"
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end mt-5">
                <button
                  onClick={handleSaveNotif}
                  disabled={savingNotif}
                  className="press flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-5 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors disabled:opacity-60"
                >
                  {savingNotif && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                  {t("settings.saveNotifications")}
                </button>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Security */}
            <div id="sec-security" className="scroll-mt-20 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("settings.security")}</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Lock className="h-4 w-4 text-[var(--text-muted)]" />
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{t("settings.password")}</p>
                      <p className="text-xs text-[var(--text-muted)]">{t("settings.passwordDesc")}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPwOpen(true)}
                    className="press text-xs font-medium border border-[var(--border)] rounded-lg px-3 py-1.5 text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
                  >
                    {t("settings.change")}
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Shield className="h-4 w-4 text-[var(--text-muted)]" />
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{t("settings.twoFactor")}</p>
                      <p className="text-xs text-[var(--text-muted)]">{t("settings.twoFactorDesc")}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[var(--income)] border border-[var(--income)]/20 rounded-lg px-2.5 py-1">{t("settings.enabled")}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-4 w-4 text-[var(--text-muted)]" />
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{t("settings.activeSessions")}</p>
                      <p className="text-xs text-[var(--text-muted)]">{t("settings.activeSessionsDesc")}</p>
                    </div>
                  </div>
                  <button className="text-xs font-medium border border-[var(--border)] rounded-lg px-3 py-1.5 text-[var(--text-secondary)] hover:bg-[var(--secondary)]">
                    {t("settings.manage")}
                  </button>
                </div>
              </div>
            </div>

            {/* Connected Accounts */}
            <div id="sec-connected" className="scroll-mt-20 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("settings.connectedAccounts")}</h3>
                <button onClick={() => router.push("/wallet")} className="text-xs font-medium text-[var(--primary)] hover:underline">{t("settings.viewAll")}</button>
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
                      <span className="text-xs font-medium text-[var(--income)] border border-[var(--income)]/20 rounded-full px-2.5 py-0.5">{t("settings.connected")}</span>
                      <button onClick={() => router.push("/wallet")} aria-label={t("settings.manage")} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => router.push("/wallet")}
                className="press mt-4 w-full flex items-center justify-center gap-1.5 h-9 rounded-lg border border-dashed border-[var(--primary)]/30 text-[var(--primary)] text-sm font-medium hover:bg-[var(--accent)] transition-colors"
              >
                {t("settings.connectNew")}
              </button>
            </div>

            {/* Subscription */}
            <div id="sec-subscription" className="scroll-mt-20 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("settings.subscription")}</h3>
                <span className="text-xs font-medium bg-[var(--primary)] text-white rounded-full px-2.5 py-0.5">{t("settings.premiumPlan")}</span>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]">
                  <Shield className="h-5 w-5 text-[var(--primary)]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{t("settings.premiumPlan")}</p>
                  <p className="text-xs text-[var(--text-muted)]">{t("settings.perMonth")}</p>
                  <p className="text-xs text-[var(--text-muted)]">{t("settings.nextBilling")}</p>
                </div>
              </div>

              <button className="w-full h-9 rounded-lg border border-[var(--primary)] text-[var(--primary)] text-sm font-medium hover:bg-[var(--accent)] transition-colors mb-4">
                {t("settings.manageSubscription")}
              </button>

              <div className="grid grid-cols-2 gap-2">
                {[t("settings.featUnlimited"), t("settings.featExport"), t("settings.featAnalytics"), t("settings.featSupport"), t("settings.featCategories"), t("settings.featGoals")].map((feat) => (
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

      <ChangePasswordDialog open={pwOpen} onClose={() => setPwOpen(false)} />
    </div>
  );
}
