/**
 * Central site-wide constants for business-facing surfaces
 * (legal pages, pricing, feedback, upgrade prompts).
 */

export const SUPPORT_EMAIL = "navnathkadam566@gmail.com";

/**
 * Owner allowlist for complimentary Pro access. Backend-provided `user.plan`
 * is the primary entitlement source; this list remains a fallback for accounts
 * that should always resolve to Pro.
 */
export const PRO_OWNER_EMAILS = ["navnathkadam284@gmail.com"];

export const FREE_PRICING = { inr: 0, usd: 0 } as const;
export const PRO_PRICING = { inr: 399, usd: 7.99 } as const;

export type DetectedCurrency = "INR" | "USD";

/**
 * Automatically detects whether the visitor is in India (INR) or international (USD)
 * using browser timezone and locale hints, defaulting to USD outside India.
 */
export function detectBillingCurrency(): DetectedCurrency {
  if (typeof window === "undefined") return "USD";

  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (
      timeZone === "Asia/Kolkata" ||
      timeZone === "Asia/Calcutta" ||
      timeZone === "Indian/Kolkata"
    ) {
      return "INR";
    }

    const locales = [
      ...(Array.isArray(navigator.languages) ? navigator.languages : []),
      navigator.language,
    ].filter(Boolean);

    const hasIndianLocale = locales.some((loc) =>
      /(?:^|[-_])IN$/i.test(loc.trim()),
    );
    if (hasIndianLocale) {
      return "INR";
    }
  } catch {
    // Fallback to USD if Intl/navigator inspection fails
  }

  return "USD";
}
