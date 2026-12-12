"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import UpgradeModal from "@/components/UpgradeModal";
import ProVerifiedBadge from "@/components/ProVerifiedBadge";
import { useThemeStore } from "@/store/useThemeStore";
import { useAuthStore } from "@/store/useAuthStore";
import { PLAN_LIMITS, resolvePlan } from "@/lib/plans";
import {
  detectBillingCurrency,
  FREE_PRICING,
  PRO_PRICING,
  type DetectedCurrency,
} from "@/lib/site";
import { FiCheck, FiZap } from "react-icons/fi";

const FREE = PLAN_LIMITS.free;
const PRO = PLAN_LIMITS.pro;

const FREE_FEATURES = [
  `${FREE.maxWorkspaces} workspaces`,
  `${FREE.maxDiagramsPerWorkspace} diagrams per workspace`,
  `${FREE.maxNodesPerDiagram} nodes per diagram`,
  "720p watermarked video export",
  `${FREE.monthlyAiPrompts ?? 3} Relay AI prompts per month`,
  "Share diagrams with public interactive links",
  "Import and export architecture diagrams",
  "All interactive scenarios & learn tracks",
];

const PRO_FEATURES = [
  `${PRO.maxWorkspaces} workspaces`,
  `${PRO.maxDiagramsPerWorkspace} diagrams per workspace`,
  `${PRO.maxNodesPerDiagram} nodes per diagram`,
  "1080p video export with no watermark",
  `${PRO.monthlyAiPrompts} Relay AI prompts per month`,
  "Share diagrams with public interactive links",
  "Import and export architecture diagrams",
  "Priority email support",
];

const FAQS = [
  {
    q: "Is there a free plan?",
    a: "Yes. The Free plan includes workspaces, diagrams, the full canvas simulator, and 720p watermarked exports — no credit card required.",
  },
  {
    q: "Do I need a credit card to start?",
    a: "No. You can sign up and use the Free plan entirely without payment details.",
  },
  {
    q: "How do refunds and cancellations work?",
    a: "You can cancel anytime; access continues until the end of the billing period. See our Refund Policy for eligibility details.",
  },
];

export default function PricingPage() {
  const { theme, toggleTheme } = useThemeStore();
  const { user, isAuthenticated, _hasHydrated } = useAuthStore();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [currency, setCurrency] = useState<DetectedCurrency>("USD");
  const isProUser =
    _hasHydrated && isAuthenticated && resolvePlan(user) === "pro";

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setCurrency(detectBillingCurrency());
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const freePriceLabel =
    currency === "INR" ? `₹${FREE_PRICING.inr}` : `$${FREE_PRICING.usd}`;
  const proPriceLabel =
    currency === "INR" ? `₹${PRO_PRICING.inr}` : `$${PRO_PRICING.usd}`;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[color:var(--foreground)] transition-colors duration-200">
      <SiteHeader theme={theme} onToggleTheme={toggleTheme} badgeText="Pricing" />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        <section className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1 text-xs font-mono text-[color:var(--muted)] shadow-xs">
            <FiZap className="h-3 w-3 text-[color:var(--accent)]" />
            Pricing
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
            Simple pricing for serious system design practice
          </h1>
          <p className="text-sm sm:text-base text-[color:var(--muted)] leading-relaxed">
            Start free on the canvas. Upgrade to Pro for larger diagrams,
            watermark-free exports, and more Relay AI credits.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Free */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 flex flex-col shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Free</h2>
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-[color:var(--muted)]">
                Starter
              </span>
            </div>
            <div className="mt-4 flex items-end gap-1.5">
              <span className="text-4xl font-bold tracking-tight">{freePriceLabel}</span>
              <span className="pb-1 text-xs text-[color:var(--muted)]">/ month</span>
            </div>
            <p className="mt-1 text-xs text-[color:var(--muted)]">
              No credit card required.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm">
              {FREE_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <FiCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span className="text-[color:var(--foreground)]">{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 pt-6 border-t border-[var(--border)]">
              <Link
                href="/signup"
                className="inline-flex w-full items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-sm font-semibold text-[color:var(--foreground)] transition hover:border-[var(--accent)]"
              >
                Start free
              </Link>
            </div>
          </div>

          {/* Pro */}
          <div className="relative rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface)] p-6 sm:p-8 flex flex-col shadow-sm ring-1 ring-[var(--accent)]/10">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <FiZap className="h-4 w-4 text-[color:var(--accent)]" />
                Pro
              </h2>
              <span
                className={
                  isProUser
                    ? "rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400"
                    : "rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-[color:var(--accent)]"
                }
              >
                {isProUser ? "Current plan" : "Recommended"}
              </span>
            </div>
            <div className="mt-4 flex items-end gap-1.5">
              <span className="text-4xl font-bold tracking-tight">{proPriceLabel}</span>
              <span className="pb-1 text-xs text-[color:var(--muted)]">/ month</span>
            </div>
            <p className="mt-1 text-xs text-[color:var(--muted)]">
              Billed monthly in {currency}. Prices exclude applicable taxes.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm">
              {PRO_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <FiCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span className="text-[color:var(--foreground)]">{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 pt-6 border-t border-[var(--border)]">
              {!_hasHydrated ? (
                <div className="h-10 w-full animate-pulse rounded-lg bg-[var(--surface-muted)]" />
              ) : isProUser ? (
                <div className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  <FiCheck className="h-4 w-4" />
                  Pro is active
                  <ProVerifiedBadge showLabel={false} size="xs" />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setUpgradeOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
                >
                  <FiZap className="h-4 w-4" />
                  Upgrade to Pro
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="max-w-3xl space-y-4">
          <h2 className="text-lg font-semibold">Frequently asked questions</h2>
          <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            {FAQS.map((item) => (
              <div key={item.q} className="p-4 sm:p-5">
                <p className="text-sm font-semibold">{item.q}</p>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[color:var(--muted)]">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
          <p className="text-xs text-[color:var(--muted)]">
            By subscribing you agree to our{" "}
            <Link href="/terms" className="text-[color:var(--accent)] underline underline-offset-2">
              Terms of Service
            </Link>
            ,{" "}
            <Link href="/privacy" className="text-[color:var(--accent)] underline underline-offset-2">
              Privacy Policy
            </Link>
            , and{" "}
            <Link href="/refund" className="text-[color:var(--accent)] underline underline-offset-2">
              Refund Policy
            </Link>
            .
          </p>
        </section>
      </main>

      <SiteFooter />

      <UpgradeModal
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        source="pricing"
      />
    </div>
  );
}
