"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiCheckCircle, FiCreditCard, FiZap } from "react-icons/fi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import LegalNotice from "@/components/LegalNotice";
import { PLAN_LIMITS } from "@/lib/plans";
import { detectBillingCurrency, PRO_PRICING } from "@/lib/site";
import { trackEvent } from "@/lib/analytics";
import { useAuthStore } from "@/store/useAuthStore";
import {
  startBillingCheckout,
  type BillingCurrency,
} from "@/services/billingApi";
import { cn } from "cn";

const FREE = PLAN_LIMITS.free;
const PRO = PLAN_LIMITS.pro;

interface ComparisonRow {
  label: string;
  free: string;
  pro: string;
}

const ROWS: ComparisonRow[] = [
  {
    label: "Workspaces",
    free: `${FREE.maxWorkspaces}`,
    pro: `${PRO.maxWorkspaces}`,
  },
  {
    label: "Diagrams / workspace",
    free: `${FREE.maxDiagramsPerWorkspace}`,
    pro: `${PRO.maxDiagramsPerWorkspace}`,
  },
  {
    label: "Nodes / diagram",
    free: `${FREE.maxNodesPerDiagram}`,
    pro: `${PRO.maxNodesPerDiagram}`,
  },

  {
    label: "Video export",
    free: "720p · watermarked",
    pro: "1080p · no watermark",
  },
  {
    label: "Relay AI",
    free: `${FREE.monthlyAiPrompts ?? 3} prompts / month`,
    pro: `${PRO.monthlyAiPrompts} prompts / month`,
  },
];

export default function UpgradeModal({
  open,
  onOpenChange,
  reason,
  source = "limit",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason?: string;
  source?: string;
}) {
  const token = useAuthStore((state) => state.token);
  const [currency, setCurrency] = useState<BillingCurrency>("USD");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setCurrency(detectBillingCurrency());
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const displayPrice =
    currency === "INR" ? `₹${PRO_PRICING.inr}/mo` : `$${PRO_PRICING.usd}/mo`;

  useEffect(() => {
    if (open) {
      trackEvent("upgrade_modal_opened", { source, reason: reason ?? null });
    }
  }, [open, source, reason]);

  const handleUpgrade = async () => {
    if (!token) {
      window.location.href = "/signin?next=/pricing";
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError(null);
    try {
      const { checkout_url } = await startBillingCheckout(currency, token);
      window.location.href = checkout_url;
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : "Unable to start checkout",
      );
      setCheckoutLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)]/10 text-[color:var(--accent)]">
              <FiZap className="h-4 w-4" />
            </span>
            Unlock FlowFrame Pro
          </DialogTitle>
          <DialogDescription>
            Higher limits, watermark-free exports, and more AI credits for
            serious system design practice.
          </DialogDescription>
        </DialogHeader>

        {reason && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-400">
            {reason}
          </div>
        )}

        <div className="grid grid-cols-[1.4fr_1fr_1fr] items-center gap-x-2 gap-y-0 text-xs">
          <div />
          <div className="pb-2 text-center text-[10px] font-mono font-bold uppercase tracking-wider text-[color:var(--muted)]">
            Free
          </div>
          <div className="pb-2 text-center text-[10px] font-mono font-bold uppercase tracking-wider text-[color:var(--accent)]">
            Pro
          </div>

          {ROWS.map((row, index) => (
            <div key={row.label} className="contents">
              <div
                className={cn(
                  "py-1.5 text-[color:var(--muted)]",
                  index !== 0 && "border-t border-[var(--border)]",
                )}
              >
                {row.label}
              </div>
              <div
                className={cn(
                  "py-1.5 text-center text-[color:var(--muted)]",
                  index !== 0 && "border-t border-[var(--border)]",
                )}
              >
                {row.free}
              </div>
              <div
                className={cn(
                  "py-1.5 text-center font-semibold text-[color:var(--foreground)]",
                  index !== 0 && "border-t border-[var(--border)]",
                )}
              >
                {row.pro}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs">
          <FiCheckCircle className="h-3.5 w-3.5 text-emerald-500" />
          <span className="text-[color:var(--muted)]">
            Pro plan
          </span>
          <span className="font-semibold text-[color:var(--foreground)]">
            {displayPrice}
          </span>
          <span className="text-[color:var(--muted)]">· cancel anytime</span>
        </div>

        {checkoutError && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {checkoutError}
          </p>
        )}

        <LegalNotice prefix="By upgrading" />

        <DialogFooter className="gap-2 sm:justify-between">
          <Button variant="outline" size="sm" asChild>
            <Link href="/pricing" onClick={() => onOpenChange(false)}>
              View pricing
            </Link>
          </Button>
          <Button
            size="sm"
            onClick={handleUpgrade}
            disabled={checkoutLoading}
            className="gap-1.5"
          >
            <FiCreditCard className="h-3.5 w-3.5" />
            {checkoutLoading
              ? "Starting checkout..."
              : `Upgrade to Pro · ${displayPrice}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
