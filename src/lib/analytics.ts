"use client";

import { sendGAEvent } from "@next/third-parties/google";

export type AnalyticsEventName =
  | "user_signed_up"
  | "checkout_started"
  | "subscription_purchased"
  | "demo_started"
  | "glossary_visit"
  | "upgrade_modal_opened"
  | "feedback_clicked";

/**
 * Fire-and-forget GA4 event helper. Safe to call during SSR (no-op) and never
 * throws if analytics is unavailable/blocked.
 */
export function trackEvent(
  name: AnalyticsEventName,
  params: Record<string, unknown> = {},
): void {
  if (typeof window === "undefined") return;
  try {
    (sendGAEvent as unknown as (...args: unknown[]) => void)(
      "event",
      name,
      params,
    );
  } catch {
    // Analytics must never break product flows.
  }
}
