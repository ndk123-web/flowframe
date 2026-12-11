"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { useThemeStore } from "@/store/useThemeStore";
import { useToastStore } from "@/store/useToastStore";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Palette,
  Code2,
  Layers,
  Activity,
  Shield,
  Sun,
  Moon,
  LogOut,
  Check,
  Lock,
  Sparkles,
  Shuffle,
  Loader2,
  CreditCard,
  RefreshCw,
  Mail,
} from "lucide-react";
import { CARTOON_AVATARS, generateRandomCartoonAvatar } from "@/config/cartoonAvatars";
import { syncFirebaseUserApi } from "@/services/authApi";
import { getBillingStatus } from "@/services/billingApi";
import { PLAN_LIMITS, resolvePlan } from "@/lib/plans";
import { detectBillingCurrency, PRO_PRICING, SUPPORT_EMAIL } from "@/lib/site";
import ProVerifiedBadge from "@/components/ProVerifiedBadge";

interface DashboardSettingsDialogProps {
  open?: boolean;
  isOpen?: boolean;
  onOpenChange: (open: boolean) => void;
  user?: {
    id?: string;
    firebase_uid?: string;
    name?: string;
    email?: string;
    avatar?: string;
    type_of_signin?: string;
    plan?: "free" | "pro" | string | null;
    subscription_status?: string | null;
  };
  onUpdateUser?: (data: { name?: string; avatar?: string }) => void;
  onLogout?: () => void;
  theme?: "light" | "dark";
  setTheme?: (theme: "light" | "dark") => void;
  showToast?: (msg: string, type?: "info" | "success" | "error") => void;
  onUpgrade?: () => void;
  initialTab?: SettingsTab;
}

type SettingsTab =
  | "profile"
  | "plan"
  | "appearance"
  | "editor"
  | "canvas"
  | "simulation"
  | "account";

export default function DashboardSettingsDialog({
  open,
  isOpen,
  onOpenChange,
  user: propUser,
  onUpdateUser: propOnUpdateUser,
  onLogout: propOnLogout,
  theme: propTheme,
  setTheme: propSetTheme,
  showToast: propShowToast,
  onUpgrade,
  initialTab,
}: DashboardSettingsDialogProps) {
  const router = useRouter();
  const {
    user: authUser,
    token,
    updateUser: updateAuthUser,
    logout,
  } = useAuthStore();
  const { theme: themeValue, setTheme: themeSetTheme } = useThemeStore();
  const showToastStore = useToastStore((s) => s.showToast);

  const user = propUser || authUser || {};
  const theme = propTheme || (themeValue as "light" | "dark") || "dark";
  const setTheme = propSetTheme || themeSetTheme;
  const onUpdateUser = propOnUpdateUser || updateAuthUser;
  const onLogout = propOnLogout || (() => {
    logout();
    router.push("/signin");
  });
  const showToast = propShowToast || showToastStore;
  const dialogOpen = open ?? isOpen ?? false;

  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab ?? "profile");
  const [nameInput, setNameInput] = useState(user.name || "");
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatar || "");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isRefreshingBilling, setIsRefreshingBilling] = useState(false);
  const [billingCurrency, setBillingCurrency] = useState<"INR" | "USD">("USD");

  const plan = resolvePlan(user);
  const isPro = plan === "pro";
  const planLimits = PLAN_LIMITS[plan];
  const proLimits = PLAN_LIMITS.pro;
  const proPrice =
    billingCurrency === "INR" ? `₹${PRO_PRICING.inr}` : `$${PRO_PRICING.usd}`;
  const billingSupportMailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    "FlowFrame Pro cancellation request",
  )}&body=${encodeURIComponent(
    `Hello FlowFrame Support,\n\nI would like to request cancellation of my FlowFrame Pro subscription. Please confirm when the cancellation has been processed.\n\nAccount email: ${user.email || ""}`,
  )}`;

  const [editorFontSize, setEditorFontSize] = useState<number>(13);
  const [editorWordWrap, setEditorWordWrap] = useState<boolean>(true);
  const [editorTabSize, setEditorTabSize] = useState<number>(2);
  const [canvasGridType, setCanvasGridType] = useState<"dots" | "lines" | "cross" | "none">("dots");
  const [canvasSnapToGrid, setCanvasSnapToGrid] = useState<boolean>(true);
  const [simulationDefaultSpeed, setSimulationDefaultSpeed] = useState<number>(1);
  const [simulationDebugLogs, setSimulationDebugLogs] = useState<boolean>(true);

  // Sync state if user prop changes or saved locally
  React.useEffect(() => {
    const savedLocalAvatar =
      user.email && typeof window !== "undefined"
        ? localStorage.getItem(`flowframe_avatar_${user.email}`)
        : null;
    if (user.avatar || savedLocalAvatar) {
      setSelectedAvatar(user.avatar || savedLocalAvatar || "");
    }
    if (user.name) setNameInput(user.name);
  }, [user.avatar, user.name, user.email]);

  React.useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setBillingCurrency(detectBillingCurrency());
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  React.useEffect(() => {
    if (dialogOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [dialogOpen, initialTab]);

  // Derive initial letters for user avatar fallback
  const initials = (nameInput || user.name || user.email || "FF")
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleRollRandomAvatar = () => {
    const randomUrl = generateRandomCartoonAvatar();
    setSelectedAvatar(randomUrl);
  };

  const handleRefreshBillingStatus = async () => {
    if (!token) {
      showToast("Sign in again to refresh your billing status.", "error");
      return;
    }

    setIsRefreshingBilling(true);
    try {
      const billingStatus = await getBillingStatus(token);
      updateAuthUser({
        plan: billingStatus.plan,
        subscription_status: billingStatus.subscription_status ?? null,
      });

      showToast(
        billingStatus.plan === "pro"
          ? "Billing status refreshed. Your Pro plan is active."
          : "No active Pro plan is confirmed yet. If you just paid, wait a moment and check again.",
        billingStatus.plan === "pro" ? "success" : "info",
      );
    } catch (error) {
      showToast(
        error instanceof Error
          ? `Couldn't refresh billing status: ${error.message}`
          : "Couldn't refresh billing status. Please try again.",
        "error",
      );
    } finally {
      setIsRefreshingBilling(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    const updatedName = nameInput.trim() || undefined;
    const updatedAvatar = selectedAvatar.trim() || undefined;

    // 1. Update in local Zustand store immediately
    onUpdateUser({ name: updatedName, avatar: updatedAvatar });

    // 2. Persist to localStorage backup for this user account
    if (user.email && typeof window !== "undefined") {
      if (updatedAvatar) {
        localStorage.setItem(`flowframe_avatar_${user.email}`, updatedAvatar);
      } else {
        localStorage.removeItem(`flowframe_avatar_${user.email}`);
      }
    }

    // 3. Persist to MongoDB database via sync API
    if (user.email) {
      try {
        await syncFirebaseUserApi({
          email: user.email,
          firebase_uid: user.firebase_uid || user.id || "standard_user",
          name: updatedName,
          avatar: updatedAvatar,
          type_of_signin: user.type_of_signin || "email",
        });
        showToast("Profile & cartoon avatar saved to database!", "success");
      } catch (err) {
        console.warn("Could not sync avatar to database:", err);
        showToast("Profile updated locally", "info");
      }
    } else {
      showToast("Profile updated locally", "success");
    }
    setIsSavingProfile(false);
  };

  const navItems = [
    { id: "profile" as const, label: "Profile", icon: User },
    { id: "plan" as const, label: "Plan & Billing", icon: CreditCard },
    { id: "appearance" as const, label: "Appearance", icon: Palette },
    { id: "editor" as const, label: "Editor", icon: Code2 },
    { id: "canvas" as const, label: "Canvas", icon: Layers },
    { id: "simulation" as const, label: "Simulation", icon: Activity },
    { id: "account" as const, label: "Account", icon: Shield },
  ];

  return (
    <Dialog open={dialogOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl sm:max-w-3xl p-0 gap-0 overflow-hidden rounded-2xl border-border bg-card shadow-2xl">
        <div className="flex flex-col sm:flex-row min-h-[500px] h-[580px]">
          {/* Settings Sidebar */}
          <aside className="w-full sm:w-52 border-b sm:border-b-0 sm:border-r border-border bg-muted/20 p-3 sm:p-4 flex flex-col justify-between shrink-0">
            <div className="space-y-4">
              <div>
                <DialogTitle className="text-sm font-bold text-foreground">
                  Settings
                </DialogTitle>
                <DialogDescription className="text-[11px] text-muted-foreground mt-0.5">
                  FlowFrame preferences
                </DialogDescription>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer text-left ${
                        isActive
                          ? "bg-primary/10 text-primary font-semibold border border-primary/20"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                      }`}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom mini status */}
            <div className="pt-3 border-t border-border/80 hidden sm:block">
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Simulator · Ready</span>
              </div>
            </div>
          </aside>

          {/* Settings Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto p-5 sm:p-6">
            {/* 1. PROFILE */}
            {activeTab === "profile" && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Developer Profile</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Manage your identity across FlowFrame diagrams and workspaces.
                  </p>
                </div>
                <Separator />

                {/* Identity Card */}
                <div className="flex items-center gap-4 p-4 rounded-xl border border-border bg-muted/20">
                  <div className="size-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-lg font-mono shrink-0 shadow-xs overflow-hidden">
                    {selectedAvatar ? (
                      <img
                        src={selectedAvatar}
                        alt="User Cartoon Avatar"
                        className="size-full object-cover p-1"
                      />
                    ) : (
                      initials
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground truncate">
                        {nameInput || user.name || "Architect"}
                      </span>
                      <Badge variant="outline" className="text-[10px] font-mono text-primary bg-primary/10 border-primary/25">
                        Developer Tier
                      </Badge>
                    </div>
                    <p className="text-xs font-mono text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>
                </div>

                {/* Cartoon Avatar Picker */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <Sparkles className="size-3.5 text-primary" />
                      <span>Choose Cartoon Avatar</span>
                    </label>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleRollRandomAvatar}
                        className="text-[11px] font-mono text-primary hover:underline flex items-center gap-1 cursor-pointer select-none"
                        title="Generate random cartoon character"
                      >
                        <Shuffle className="size-3" />
                        <span>Surprise Me</span>
                      </button>
                      {selectedAvatar && (
                        <button
                          type="button"
                          onClick={() => setSelectedAvatar("")}
                          className="text-[10.5px] font-mono text-muted-foreground hover:text-foreground hover:underline cursor-pointer select-none"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Curated Grid of 12 Cartoon Avatars */}
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {CARTOON_AVATARS.map((av) => {
                      const isSelected = selectedAvatar === av.url;
                      return (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => setSelectedAvatar(av.url)}
                          className={`group relative p-1.5 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-1 aspect-square justify-center ${
                            isSelected
                              ? "border-primary bg-primary/15 ring-2 ring-primary/40 shadow-xs"
                              : "border-border/80 bg-muted/20 hover:bg-muted/50 hover:border-primary/40"
                          }`}
                          title={av.name}
                        >
                          <img
                            src={av.url}
                            alt={av.name}
                            className="size-8 sm:size-9 rounded-lg object-contain transition-transform group-hover:scale-105"
                            loading="lazy"
                          />
                          <span className="text-[8.5px] font-mono text-muted-foreground truncate max-w-full block">
                            {av.name}
                          </span>
                          {isSelected && (
                            <span className="absolute -top-1 -right-1 size-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[8px] font-bold shadow-xs">
                              <Check className="size-2.5 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="rounded-lg border border-border/80 bg-muted/20 px-3 py-2.5">
                    <p className="text-[10px] font-semibold text-foreground">
                      Avatar credits
                    </p>
                    <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
                      Generated by{" "}
                      <a
                        href="https://www.dicebear.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 hover:text-foreground"
                      >
                        DiceBear
                      </a>
                      :
                    </p>
                    <ul className="mt-1 space-y-0.5 text-[10px] leading-relaxed text-muted-foreground">
                      <li>
                        <a
                          href="https://bottts.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2 hover:text-foreground"
                        >
                          Bottts Neutral
                        </a>{" "}
                        by Pablo Stanley (free for personal and commercial use)
                      </li>
                      <li>
                        <a
                          href="https://www.figma.com/community/file/1184595184137881796"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2 hover:text-foreground"
                        >
                          Adventurer Neutral
                        </a>{" "}
                        by Lisa Wischofsky,{" "}
                        <a
                          href="https://creativecommons.org/licenses/by/4.0/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2 hover:text-foreground"
                        >
                          CC BY 4.0
                        </a>
                      </li>
                      <li>
                        <a
                          href="https://www.figma.com/community/file/968125295144990435"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2 hover:text-foreground"
                        >
                          Fun Emoji Set
                        </a>{" "}
                        by Davis Uche,{" "}
                        <a
                          href="https://creativecommons.org/licenses/by/4.0/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2 hover:text-foreground"
                        >
                          CC BY 4.0
                        </a>
                      </li>
                    </ul>
                    <a
                      href="https://www.dicebear.com/licenses/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-[10px] text-muted-foreground underline underline-offset-2 hover:text-foreground"
                    >
                      View DiceBear style licenses
                    </a>
                  </div>
                </div>

                {/* Name Input Form */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2 rounded-lg border border-border bg-background text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Visible on shared architecture diagrams and simulation sessions.
                  </p>
                </div>

                {/* Email Read-only */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={user.email || ""}
                    disabled
                    className="w-full px-3.5 py-2 rounded-lg border border-border bg-muted/40 text-xs font-mono text-muted-foreground cursor-not-allowed"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Linked to your {user.type_of_signin || "standard"} account authentication.
                  </p>
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    size="sm"
                    disabled={isSavingProfile}
                    onClick={handleSaveProfile}
                    className="gap-1.5 shadow-xs cursor-pointer"
                  >
                    {isSavingProfile ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        <span>Saving to DB…</span>
                      </>
                    ) : (
                      <>
                        <Check className="size-3.5" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* 2. PLAN & BILLING */}
            {activeTab === "plan" && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    Plan & Billing
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    See what is included and upgrade only when you need more room.
                  </p>
                </div>
                <Separator />

                <div
                  className={`rounded-2xl border p-5 ${
                    isPro
                      ? "border-emerald-500/25 bg-emerald-500/5"
                      : "border-primary/25 bg-primary/5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex size-10 items-center justify-center rounded-xl border ${
                          isPro
                            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-500"
                            : "border-primary/25 bg-primary/10 text-primary"
                        }`}
                      >
                        <Sparkles className="size-4.5" />
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-bold text-foreground">
                            FlowFrame {isPro ? "Pro" : "Free"}
                          </p>
                          {isPro && <ProVerifiedBadge />}
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {isPro
                            ? "Your Pro plan is active. Higher limits are available across every workspace."
                            : "You are on the Free plan. Upgrade whenever you need more capacity."}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={`shrink-0 text-[10px] font-mono ${
                        isPro
                          ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-500"
                          : "border-primary/25 bg-primary/10 text-primary"
                      }`}
                    >
                      {isPro ? "Active" : "Free"}
                    </Badge>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {[
                      ["Workspaces", planLimits.maxWorkspaces],
                      ["Diagrams / workspace", planLimits.maxDiagramsPerWorkspace],
                      ["Nodes / diagram", planLimits.maxNodesPerDiagram],
                      ["Relay AI / month", planLimits.monthlyAiPrompts ?? 0],
                      ["Video export", planLimits.exportResolution],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg border border-border/80 bg-card/70 px-3 py-2"
                      >
                        <p className="text-[10px] font-mono uppercase tracking-wide text-muted-foreground">
                          {label}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-foreground">
                          {value}
                          {label === "Video export" && !planLimits.watermark
                            ? " · no watermark"
                            : ""}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 space-y-2">
                    <p className="text-[10px] font-mono font-semibold uppercase tracking-wide text-muted-foreground">
                      Export quality
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="flex items-center justify-between rounded-lg border border-border/80 bg-card/70 px-3 py-2">
                        <span className="text-xs font-medium text-foreground">720p video</span>
                        <Badge variant="outline" className="text-[9px] font-mono text-emerald-500 border-emerald-500/25 bg-emerald-500/10">
                          Included
                        </Badge>
                      </div>
                      <div
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                          isPro
                            ? "border-emerald-500/25 bg-emerald-500/5"
                            : "border-amber-500/25 bg-amber-500/5"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                          {!isPro && <Lock className="size-3 text-amber-400" />}
                          1080p · no watermark
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[9px] font-mono ${
                            isPro
                              ? "text-emerald-500 border-emerald-500/25 bg-emerald-500/10"
                              : "text-amber-500 border-amber-500/25 bg-amber-500/10"
                          }`}
                        >
                          {isPro ? "Active" : "Pro"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {!isPro ? (
                    <>
                      <div className="mt-5 border-t border-border/80 pt-4">
                        <p className="text-xs font-semibold text-foreground">
                          What Pro adds
                        </p>
                        <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                          <li className="flex items-start gap-2">
                            <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                            <span>
                              {proLimits.maxWorkspaces} workspaces and{" "}
                              {proLimits.maxDiagramsPerWorkspace} diagrams per
                              workspace
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                            <span>
                              {proLimits.maxNodesPerDiagram} nodes per diagram for
                              larger architectures
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                            <span>
                              {proLimits.monthlyAiPrompts} Relay AI prompts, 1080p
                              exports, and priority support
                            </span>
                          </li>
                        </ul>
                      </div>

                      <div className="mt-5 flex flex-col gap-3 border-t border-border/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <span className="text-lg font-bold text-foreground">
                            {proPrice}
                          </span>
                          <span className="ml-1 text-[11px] text-muted-foreground">
                            / month
                          </span>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          onClick={onUpgrade}
                          disabled={!onUpgrade}
                          className="gap-1.5 shadow-xs"
                        >
                          <Sparkles className="size-3.5" />
                          Upgrade to Pro
                        </Button>
                      </div>
                      <p className="mt-2 text-[10px] text-muted-foreground">
                        Optional upgrade. Cancel anytime; access continues until the
                        end of the billing period.
                      </p>
                    </>
                  ) : (
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/80 pt-4">
                      <div>
                        <p className="text-xs font-semibold text-foreground">
                          Pro is active
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          You have access to every Pro limit and benefit.
                        </p>
                      </div>
                      <Check className="size-5 shrink-0 text-emerald-500" />
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Recently paid for Pro?
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                        Refresh your billing status if your plan has not updated
                        yet. If payment is still being confirmed, wait briefly
                        and check again.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRefreshBillingStatus}
                      disabled={isRefreshingBilling}
                      className="shrink-0 gap-1.5"
                    >
                      {isRefreshingBilling ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="size-3.5" />
                      )}
                      {isRefreshingBilling ? "Checking..." : "Refresh plan status"}
                    </Button>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Want to cancel Pro?
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                        Email support with a pre-filled cancellation request.
                        Cancellation stops future renewals once processed; it
                        does not automatically refund the current billing
                        period. For charge questions, include your order
                        reference.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        window.location.href = billingSupportMailto;
                      }}
                      className="shrink-0 gap-1.5"
                    >
                      <Mail className="size-3.5" />
                      Email billing support
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* 3. APPEARANCE */}
            {activeTab === "appearance" && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Interface Appearance</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Customize the look and feel of the visual canvas and dashboard.
                  </p>
                </div>
                <Separator />

                <div className="space-y-3">
                  <label className="text-xs font-semibold text-foreground">Theme Mode</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Dark Theme Option */}
                    <button
                      type="button"
                      onClick={() => setTheme("dark")}
                      className={`p-4 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-3 ${
                        theme === "dark"
                          ? "border-primary bg-primary/5 ring-1 ring-primary shadow-xs"
                          : "border-border bg-card hover:bg-muted/30"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Moon className="size-4 text-primary" />
                          <span className="text-xs font-bold text-foreground">Engineering Dark</span>
                        </div>
                        {theme === "dark" && <Check className="size-4 text-primary" />}
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        Deep contrast palette optimized for topology simulation and long coding sessions.
                      </p>
                    </button>

                    {/* Light Theme Option */}
                    <button
                      type="button"
                      onClick={() => setTheme("light")}
                      className={`p-4 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-3 ${
                        theme === "light"
                          ? "border-primary bg-primary/5 ring-1 ring-primary shadow-xs"
                          : "border-border bg-card hover:bg-muted/30"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sun className="size-4 text-amber-500" />
                          <span className="text-xs font-bold text-foreground">Clean Light</span>
                        </div>
                        {theme === "light" && <Check className="size-4 text-primary" />}
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        High-legibility light mode with crisp borders and clean contrast.
                      </p>
                    </button>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <label className="text-xs font-semibold text-foreground">Accent Tone</label>
                  <div className="flex items-center gap-2 p-3 rounded-lg border border-border bg-muted/20">
                    <span className="size-4 rounded-full bg-blue-500 shadow-xs" />
                    <span className="text-xs font-mono font-medium text-foreground">FlowFrame Cobalt (Default)</span>
                    <Badge variant="outline" className="ml-auto text-[10px] font-mono">Restrained</Badge>
                  </div>
                </div>
              </div>
            )}

            {/* 3. EDITOR */}
            {activeTab === "editor" && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h3 className="text-base font-semibold text-foreground">DSL Code Editor</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Configure the CodeMirror 6 engine for FlowFrame architecture scripts.
                  </p>
                </div>
                <Separator />

                {/* Font Size */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Editor Font Size</p>
                    <p className="text-[11px] text-muted-foreground">Adjust text scale in the DSL editor</p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-muted/40 p-1 rounded-lg border border-border">
                    {[12, 13, 14, 16].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setEditorFontSize(sz)}
                        className={`px-2.5 py-1 rounded text-xs font-mono font-medium transition cursor-pointer ${
                          editorFontSize === sz
                            ? "bg-card text-primary font-bold shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {sz}px
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab Size */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Tab Indentation</p>
                    <p className="text-[11px] text-muted-foreground">Number of spaces per indentation level</p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-muted/40 p-1 rounded-lg border border-border">
                    {[2, 4].map((ts) => (
                      <button
                        key={ts}
                        type="button"
                        onClick={() => setEditorTabSize(ts)}
                        className={`px-3 py-1 rounded text-xs font-mono font-medium transition cursor-pointer ${
                          editorTabSize === ts
                            ? "bg-card text-primary font-bold shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {ts} spaces
                      </button>
                    ))}
                  </div>
                </div>

                {/* Word Wrap */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Word Wrap</p>
                    <p className="text-[11px] text-muted-foreground">Wrap long DSL lines to viewport width</p>
                  </div>
                  <Button
                    variant={editorWordWrap ? "default" : "outline"}
                    size="sm"
                    onClick={() => setEditorWordWrap((p) => !p)}
                    className="h-8 text-xs font-mono"
                  >
                    {editorWordWrap ? "Enabled" : "Disabled"}
                  </Button>
                </div>
              </div>
            )}

            {/* 4. CANVAS */}
            {activeTab === "canvas" && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Canvas & Viewport</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Default grid and alignment behavior for system diagrams.
                  </p>
                </div>
                <Separator />

                {/* Grid Pattern */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground">Default Grid Pattern</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(["dots", "lines", "cross", "none"] as const).map((pat) => (
                      <button
                        key={pat}
                        type="button"
                        onClick={() => setCanvasGridType(pat)}
                        className={`py-2 px-3 rounded-lg border text-xs font-medium capitalize transition cursor-pointer text-center ${
                          canvasGridType === pat
                            ? "border-primary bg-primary/10 text-primary font-bold shadow-xs"
                            : "border-border bg-card text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {pat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Snap to Grid */}
                <div className="flex items-center justify-between pt-2">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Snap to Grid</p>
                    <p className="text-[11px] text-muted-foreground">Align dragged architecture nodes automatically</p>
                  </div>
                  <Button
                    variant={canvasSnapToGrid ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCanvasSnapToGrid((p) => !p)}
                    className="h-8 text-xs font-mono"
                  >
                    {canvasSnapToGrid ? "Enabled" : "Disabled"}
                  </Button>
                </div>
              </div>
            )}

            {/* 5. SIMULATION */}
            {activeTab === "simulation" && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Simulation Engine</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Configure execution speeds and trace diagnostics.
                  </p>
                </div>
                <Separator />

                {/* Default Speed */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Default Playback Speed</p>
                    <p className="text-[11px] text-muted-foreground">Simulation step timing multiplier</p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-muted/40 p-1 rounded-lg border border-border">
                    {[0.5, 1, 2].map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setSimulationDefaultSpeed(spd)}
                        className={`px-2.5 py-1 rounded text-xs font-mono font-medium transition cursor-pointer ${
                          simulationDefaultSpeed === spd
                            ? "bg-card text-primary font-bold shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Debug Logs */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Simulation Debug Logs</p>
                    <p className="text-[11px] text-muted-foreground">Show packet frame inspector and routing events</p>
                  </div>
                  <Button
                    variant={simulationDebugLogs ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSimulationDebugLogs((p) => !p)}
                    className="h-8 text-xs font-mono"
                  >
                    {simulationDebugLogs ? "Visible" : "Hidden"}
                  </Button>
                </div>
              </div>
            )}

            {/* 6. ACCOUNT */}
            {activeTab === "account" && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Account & Session</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Session authentication and credentials.
                  </p>
                </div>
                <Separator />

                <div className="p-4 rounded-xl border border-border bg-muted/15 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Account Status</span>
                    <Badge variant="outline" className="text-emerald-500 border-emerald-500/25 bg-emerald-500/10 text-[10px] font-mono">
                      Active
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Auth Provider</span>
                    <span className="font-mono text-foreground capitalize">{user.type_of_signin || "Email Token"}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Environment</span>
                    <span className="font-mono text-foreground">FlowFrame Cloud</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-border flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Sign Out</p>
                    <p className="text-[11px] text-muted-foreground">Terminate your current local session</p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      onOpenChange(false);
                      onLogout();
                    }}
                    className="gap-1.5 shadow-xs"
                  >
                    <LogOut className="size-3.5" />
                    <span>Sign Out</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
