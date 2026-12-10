"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiClock,
  FiRefreshCw,
  FiXCircle,
} from "react-icons/fi";
import { useAuthStore } from "@/store/useAuthStore";
import { getOrderStatus } from "@/services/billingApi";

type ConfirmationState = "checking" | "active" | "pending" | "failed" | "error";

const MAX_ATTEMPTS = 12;

function BillingSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const token = useAuthStore((state) => state.token);
  const updateUser = useAuthStore((state) => state.updateUser);
  const [state, setState] = useState<ConfirmationState>("checking");
  const [message, setMessage] = useState(
    "Confirming your payment with the billing provider...",
  );
  const [retryKey, setRetryKey] = useState(0);
  const missingOrder = !orderId;
  const effectiveState: ConfirmationState = !token
    ? "pending"
    : missingOrder
      ? "error"
      : state;
  const effectiveMessage = !token
    ? "Sign in again to confirm your subscription."
    : missingOrder
      ? "Missing order reference. Return to the pricing page and start checkout again."
      : message;
  const canRetry =
    Boolean(token && orderId) &&
    (effectiveState === "pending" || effectiveState === "error");

  useEffect(() => {
    if (!token || !orderId) return;

    let cancelled = false;
    let attempts = 0;
    let receivedResponse = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const poll = async () => {
      attempts += 1;
      try {
        const order = await getOrderStatus(orderId, token);
        if (cancelled) return;

        receivedResponse = true;
        updateUser({
          plan: order.plan,
          subscription_status: order.subscription_status ?? null,
        });

        if (order.plan === "pro") {
          setState("active");
          setMessage("Your Pro subscription is active. Enjoy the upgrade!");
          return;
        }

        if (order.status === "abandoned" || order.status === "refunded") {
          setState("failed");
          setMessage(
            order.status === "refunded"
              ? "This payment was refunded. Your Pro plan is not active."
              : "Payment could not be completed. You have not been upgraded.",
          );
          return;
        }

        if (attempts >= MAX_ATTEMPTS) {
          setState("pending");
          setMessage(
            "Payment submitted. The billing provider is still confirming it — check again in a moment.",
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

  const icon =
    effectiveState === "active" ? (
      <FiCheckCircle className="h-10 w-10 text-emerald-500" />
    ) : effectiveState === "failed" || effectiveState === "error" ? (
      <FiXCircle className="h-10 w-10 text-destructive" />
    ) : (
      <FiClock className="h-10 w-10 text-[color:var(--accent)]" />
    );

  const title = !token
    ? "Sign in to continue"
    : missingOrder
      ? "Order reference missing"
      : effectiveState === "active"
        ? "Welcome to FlowFrame Pro"
        : effectiveState === "failed"
          ? "Upgrade not completed"
          : effectiveState === "error"
            ? "Confirmation delayed"
            : "Finalizing your upgrade";

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-12 text-[color:var(--foreground)]">
      <div className="mx-auto w-full max-w-lg space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm">
        <div className="space-y-3 text-center">
          <div className="flex justify-center">{icon}</div>
          <h1 className="text-xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm leading-relaxed text-[color:var(--muted)]">
            {effectiveMessage}
          </p>
          {orderId && (
            <p className="font-mono text-[11px] text-[color:var(--muted)]">
              Order reference: {orderId}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          {canRetry && (
            <button
              type="button"
              onClick={() => {
                setState("checking");
                setMessage("Confirming your order with the billing provider...");
                setRetryKey((value) => value + 1);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              <FiRefreshCw className="h-4 w-4" />
              Check again
            </button>
          )}
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <FiArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
          >
            View plans
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BillingSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[color:var(--muted)]">
          Loading checkout status...
        </div>
      }
    >
      <BillingSuccessContent />
    </Suspense>
  );
}
