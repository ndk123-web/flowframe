/**
 * Central site-wide constants for business-facing surfaces
 * (legal pages, pricing, feedback, upgrade prompts).
 */

export const SUPPORT_EMAIL = "navnathkadam566@gmail.com";

/**
 * Owner allowlist that unlocks Pro features while the backend does not yet
 * expose a `plan` field on the user model. Add future Pro accounts here, or
 * switch to `user.plan === "pro"` once the API persists plans.
 */
export const PRO_OWNER_EMAILS = ["navnathkadam284@gmail.com"];

export const FREE_PRICING = { inr: 0, usd: 0 } as const;
export const PRO_PRICING = { inr: 399, usd: 7.99 } as const;
