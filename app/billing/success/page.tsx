"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock3,
  Copy,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  Loader2,
  Mail,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import ProVerifiedBadge from "@/components/ProVerifiedBadge";
import { Button } from "@/components/ui/button";
import { PLAN_LIMITS } from "@/lib/plans";
import { SUPPORT_EMAIL } from "@/lib/site";
import { getOrderStatus, type OrderStatusResponse } from "@/services/billingApi";
import { useAuthStore } from "@/store/useAuthStore";
import { useThemeStore } from "@/store/useThemeStore";
import { cn } from "cn";

type ConfirmationState = "checking" | "active" | "pending" | "failed" | "error";
type ViewState = ConfirmationState | "auth";

const MAX_ATTEMPTS = 12;
const PRO = PLAN_LIMITS.pro;

const PRO_BENEFITS = [
  `${PRO.maxWorkspaces} workspaces`,
  `${PRO.monthlyAiPrompts} Relay AI prompts / month`,
  `${PRO.exportResolution} exports with no watermark`,
];

const STEPS = [
  {
    label: "Checkout",
    detail: "Order created",
    icon: ReceiptText,
  },
  {
    label: "Payment",
    detail: "Provider confirmation",
    icon: ShieldCheck,
  },
  {
    label: "Pro access",
    detail: "Plan activated",
    icon: Sparkles,
  },
];

function formatAmount(amount: number, currency: string) {
  const code = currency.toUpperCase();
  const value = amount / 100;

  try {
    return new Intl.NumberFormat(code === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: code,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${code} ${value.toFixed(2)}`;
  }
}

function formatDate(timestamp?: number | null) {
  if (!timestamp) return null;

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(timestamp));
}

function orderStatusLabel(status?: string) {
  switch (status) {
    case "completed":
      return "Paid";
    case "abandoned":
      return "Abandoned";
    case "refunded":
      return "Refunded";
    default:
      return "Pending";
  }
}

function BillingSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const token = useAuthStore((state) => state.token);
  const updateUser = useAuthStore((state) => state.updateUser);
  const [state, setState] = useState<ConfirmationState>("checking");
  const [message, setMessage] = useState(
    "Confirming your payment with the billing provider. This usually takes a few seconds.",
  );
  const [order, setOrder] = useState<OrderStatusResponse | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const missingOrder = !orderId;
  const viewState: ViewState = !token ? "auth" : missingOrder ? "error" : state;
  const isChecking = viewState === "checking";
  const isActive = viewState === "active";
  const isFailed = viewState === "failed";
  const isError = viewState === "error";

  const title = !token
    ? "Sign in to confirm your upgrade"
    : missingOrder
      ? "Checkout reference missing"
      : isActive
        ? "You're on FlowFrame Pro"
        : isFailed
          ? "This upgrade didn't complete"
          : isError
            ? "We couldn't confirm your order yet"
            : state === "pending"
              ? "Payment received"
              : "Finalizing your Pro upgrade";

  const description = !token
    ? "Your checkout was returned without an active session. Sign in again to verify your order and activate Pro."
    : missingOrder
      ? "This page needs an order reference from checkout. Return to pricing and start the upgrade again."
      : message;

  const statusLabel = !token
    ? "Sign in required"
    : missingOrder
      ? "Order missing"
      : isActive
        ? "Subscription active"
        : isFailed
          ? "Upgrade failed"
          : isError
            ? "Confirmation delayed"
            : state === "pending"
              ? "Awaiting confirmation"
              : "Verifying payment";

  const accentLine = isActive
    ? "via-emerald-500/60"
    : isFailed
      ? "via-destructive/60"
      : isError
        ? "via-amber-500/60"
        : "via-[var(--accent)]/60";

  const statusPill = isActive
    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
    : isFailed
      ? "border-destructive/20 bg-destructive/10 text-destructive"
      : isError
        ? "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400"
        : "border-[var(--accent)]/20 bg-[var(--accent)]/10 text-[color:var(--accent)]";

  const iconShell = isActive
    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
    : isFailed
      ? "border-destructive/20 bg-destructive/10 text-destructive"
      : isError
        ? "border-amber-500/20 bg-amber-500/10 text-amber-500"
        : "border-[var(--accent)]/20 bg-[var(--accent)]/10 text-[color:var(--accent)]";

  const orderStatusPill =
    order?.status === "completed"
      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
      : order?.status === "abandoned" || order?.status === "refunded"
        ? "border-destructive/20 bg-destructive/10 text-destructive"
        : "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400";

  const periodEnd = formatDate(order?.current_period_end);
  const signInHref = missingOrder
    ? "/signin"
    : `/signin?next=${encodeURIComponent(`/billing/success?order_id=${orderId}`)}`;

  useEffect(() => {
    if (!copied) return;

    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!token || !orderId) return;

    let cancelled = false;
    let attempts = 0;
    let receivedResponse = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const poll = async () => {
      attempts += 1;
      try {
        const nextOrder = await getOrderStatus(orderId, token);
        if (cancelled) return;

        receivedResponse = true;
        setOrder(nextOrder);
        updateUser({
          plan: nextOrder.plan,
          subscription_status: nextOrder.subscription_status ?? null,
        });

        if (nextOrder.plan === "pro") {
          setState("active");
          setMessage(
            "Payment confirmed. Your Pro limits and benefits are now active across every workspace.",
          );
          return;
        }

        if (
          nextOrder.status === "abandoned" ||
          nextOrder.status === "refunded"
        ) {
          setState("failed");
          setMessage(
            nextOrder.status === "refunded"
              ? "This payment was refunded. Your Pro plan is not active."
              : "Payment could not be completed. You have not been upgraded.",
          );
          return;
        }

        if (attempts >= MAX_ATTEMPTS) {
          setState("pending");
          setMessage(
            "Your payment was submitted, but the billing provider is still confirming it. You can check again in a moment.",
          );
          return;
        }
      } catch (err) {
        if (cancelled) return;

        if (attempts >= MAX_ATTEMPTS) {
          setState(receivedResponse ? "pending" : "error");
          setMessage(
            receivedResponse
              ? "Confirmation is taking longer than expected. Check again in a moment."
              : err instanceof Error
                ? err.message
                : "We could not confirm your order yet.",
          );
          return;
        }
      }

      if (!cancelled) {
        const delay = Math.min(2000 + (attempts - 1) * 1000, 8000);
        timer = setTimeout(poll, delay);
      }
    };

    poll();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [token, orderId, updateUser, retryKey]);

  const handleCopyOrderId = async () => {
    if (!orderId) return;

    try {
      await navigator.clipboard.writeText(orderId);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleRetry = () => {
    setState("checking");
    setMessage(
      "Confirming your payment with the billing provider. This usually takes a few seconds.",
    );
    setRetryKey((value) => value + 1);
  };

  const stepStates = (() => {
    if (!token || !orderId) return ["upcoming", "upcoming", "upcoming"];

    return [
      "complete",
      isActive ? "complete" : isFailed ? "error" : "current",
      isActive ? "complete" : "upcoming",
    ];
  })();

  return (
    <main className="relative flex-1 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 technical-grid opacity-[0.18]" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[var(--accent)]/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-1.5 text-[11px] font-mono font-medium text-[color:var(--muted)]"
          >
            <Link
              href="/pricing"
              className="transition-colors hover:text-[color:var(--foreground)]"
            >
              Billing
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[color:var(--foreground)]">
              Checkout confirmation
            </span>
          </nav>

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
            <section className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
              <div
                className={cn(
                  "absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent",
                  accentLine,
                )}
              />

              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={cn(
                      "relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border",
                      iconShell,
                    )}
                  >
                    {isChecking ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : isActive ? (
                      <CircleCheck className="h-6 w-6" />
                    ) : isFailed ? (
                      <CircleX className="h-6 w-6" />
                    ) : isError ? (
                      <CircleAlert className="h-6 w-6" />
                    ) : (
                      <Clock3 className="h-6 w-6" />
                    )}
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider",
                      statusPill,
                    )}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {statusLabel}
                  </span>
                </div>

                <div className="mt-5 space-y-2" aria-live="polite">
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {title}
                  </h1>
                  <p className="max-w-xl text-sm leading-relaxed text-[color:var(--muted)]">
                    {description}
                  </p>
                </div>

                {isChecking && (
                  <div className="mt-5 h-1 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                    <div className="h-full w-1/2 animate-pulse rounded-full bg-[var(--accent)]" />
                  </div>
                )}

                {isActive && (
                  <div className="mt-6 grid gap-2 border-t border-[var(--border)] pt-5 sm:grid-cols-3">
                    {PRO_BENEFITS.map((benefit) => (
                      <div
                        key={benefit}
                        className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2.5 text-xs"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        <span className="font-medium">{benefit}</span>
                      </div>
                    ))}
                  </div>
                )}

                {token && orderId && (
                  <ol className="mt-6 grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-5">
                    {STEPS.map((step, index) => {
                      const stepState = stepStates[index];
                      const StepIcon = step.icon;

                      return (
                        <li
                          key={step.label}
                          className="flex flex-col items-center gap-2 text-center"
                        >
                          <span
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold",
                              stepState === "complete"
                                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                                : stepState === "current"
                                  ? "border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[color:var(--accent)]"
                                  : stepState === "error"
                                    ? "border-destructive/20 bg-destructive/10 text-destructive"
                                    : "border-[var(--border)] bg-[var(--surface-muted)] text-[color:var(--muted)]",
                            )}
                          >
                            {stepState === "complete" ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : stepState === "current" && isChecking ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : stepState === "error" ? (
                              <CircleAlert className="h-3.5 w-3.5" />
                            ) : (
                              <StepIcon className="h-3.5 w-3.5" />
                            )}
                          </span>
                          <span>
                            <span className="block text-[11px] font-semibold">
                              {step.label}
                            </span>
                            <span className="mt-0.5 block text-[10px] text-[color:var(--muted)]">
                              {step.detail}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                )}

                <div className="mt-7 flex flex-col gap-2 sm:flex-row">
                  {!token ? (
                    <>
                      <Button asChild className="h-9 gap-1.5 px-4">
                        <Link href={signInHref}>
                          Sign in to continue
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        asChild
                        className="h-9 gap-1.5 px-4"
                      >
                        <Link href="/pricing">View plans</Link>
                      </Button>
                    </>
                  ) : missingOrder ? (
                    <>
                      <Button asChild className="h-9 gap-1.5 px-4">
                        <Link href="/pricing">
                          Return to pricing
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        asChild
                        className="h-9 gap-1.5 px-4"
                      >
                        <Link href="/dashboard">
                          <LayoutDashboard className="h-4 w-4" />
                          Dashboard
                        </Link>
                      </Button>
                    </>
                  ) : isActive ? (
                    <>
                      <Button asChild className="h-9 gap-1.5 px-4">
                        <Link href="/dashboard">
                          <LayoutDashboard className="h-4 w-4" />
                          Open dashboard
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        asChild
                        className="h-9 gap-1.5 px-4"
                      >
                        <Link href="/workspace">
                          Start building
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </>
                  ) : isFailed ? (
                    <>
                      <Button asChild className="h-9 gap-1.5 px-4">
                        <Link href="/pricing">
                          Choose a plan
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        asChild
                        className="h-9 gap-1.5 px-4"
                      >
                        <Link href="/dashboard">
                          <ArrowLeft className="h-4 w-4" />
                          Back to dashboard
                        </Link>
                      </Button>
                    </>
                  ) : (
                    <>
                      {isChecking ? (
                        <Button disabled className="h-9 gap-1.5 px-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Confirming payment
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          onClick={handleRetry}
                          className="h-9 gap-1.5 px-4"
                        >
                          <RefreshCw className="h-4 w-4" />
                          Check again
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        asChild
                        className="h-9 gap-1.5 px-4"
                      >
                        <Link href="/dashboard">
                          <LayoutDashboard className="h-4 w-4" />
                          Go to dashboard
                        </Link>
                      </Button>
                    </>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[var(--border)] pt-4 text-[11px] text-[color:var(--muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Secured by Dodo Payments
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5" />
                    Cancel anytime
                  </span>
                </div>
              </div>
            </section>

            <aside className="space-y-4">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
                  <div>
                    <p className="text-sm font-semibold">Order summary</p>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <p className="text-[11px] text-[color:var(--muted)]">
                        FlowFrame Pro · Monthly
                      </p>
                      {isActive && <ProVerifiedBadge />}
                    </div>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-[color:var(--muted)]">
                    <ReceiptText className="h-4 w-4" />
                  </span>
                </div>

                <dl className="divide-y divide-[var(--border)] text-xs">
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-[color:var(--muted)]">Amount</dt>
                    <dd className="font-semibold">
                      {order
                        ? formatAmount(order.amount, order.currency)
                        : "—"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-[color:var(--muted)]">Status</dt>
                    <dd>
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wide",
                          orderStatusPill,
                        )}
                      >
                        {orderStatusLabel(order?.status)}
                      </span>
                    </dd>
                  </div>
                  {isActive && periodEnd && (
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-[color:var(--muted)]">
                        {order?.cancel_at_period_end
                          ? "Access until"
                          : "Renews on"}
                      </dt>
                      <dd className="font-medium">{periodEnd}</dd>
                    </div>
                  )}
                  <div className="py-3">
                    <dt className="text-[color:var(--muted)]">Reference</dt>
                    <dd className="mt-1.5">
                      {orderId ? (
                        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1.5">
                          <code
                            className="min-w-0 flex-1 truncate font-mono text-[10px] text-[color:var(--foreground)]"
                            title={orderId}
                          >
                            {orderId}
                          </code>
                          <button
                            type="button"
                            onClick={handleCopyOrderId}
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[color:var(--muted)] transition hover:bg-[var(--surface)] hover:text-[color:var(--foreground)]"
                            aria-label="Copy order reference"
                          >
                            {copied ? (
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[color:var(--muted)]">
                          Not provided
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-[color:var(--accent)]">
                    <LifeBuoy className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Need a hand?</p>
                    <p className="text-[11px] text-[color:var(--muted)]">
                      We usually reply within one business day.
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[color:var(--muted)]">
                  Charged but Pro is not active? Send us your order reference and
                  we&apos;ll sort it out.
                </p>
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                    `Billing help${orderId ? ` — ${orderId}` : ""}`,
                  )}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[color:var(--accent)] hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Contact support
                </a>
              </div>
            </aside>
          </div>
        </div>
    </main>
  );
}

function BillingSuccessFallback() {
  return (
    <main className="relative flex-1 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 technical-grid opacity-[0.18]" />
      <div className="relative mx-auto flex w-full max-w-5xl items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
        <div className="w-full max-w-lg space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
          <div className="h-14 w-14 animate-pulse rounded-2xl bg-[var(--surface-muted)]" />
          <div className="space-y-2">
            <div className="h-7 w-2/3 animate-pulse rounded-md bg-[var(--surface-muted)]" />
            <div className="h-4 w-full animate-pulse rounded-md bg-[var(--surface-muted)]" />
            <div className="h-4 w-4/5 animate-pulse rounded-md bg-[var(--surface-muted)]" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function BillingSuccessPage() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[color:var(--foreground)] transition-colors duration-200">
      <SiteHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        showHomeLink
        badgeText="Billing"
      />
      <Suspense fallback={<BillingSuccessFallback />}>
        <BillingSuccessContent />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
