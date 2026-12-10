import { PRO_OWNER_EMAILS } from "./site";

export type Plan = "free" | "pro";

export interface PlanEligibleUser {
  email?: string | null;
  plan?: string | null;
}

export interface PlanLimits {
  /** Maximum number of workspaces an account can own. */
  maxWorkspaces: number;
  /** Maximum number of diagrams per workspace. */
  maxDiagramsPerWorkspace: number;
  /** Maximum number of nodes a single diagram can contain. */
  maxNodesPerDiagram: number;
  /** Client-side simulation runs allowed per day. */
  dailySimulations: number;
  /** Monthly Relay AI prompts, or `null` for basic (unspecified) access. */
  monthlyAiPrompts: number | null;
  /** Whether exported videos carry the FlowFrame watermark. */
  watermark: boolean;
  /** Maximum exported video resolution. */
  exportResolution: "720p" | "1080p";
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    maxWorkspaces: 5,
    maxDiagramsPerWorkspace: 5,
    maxNodesPerDiagram: 25,
    dailySimulations: 30,
    monthlyAiPrompts: null,
    watermark: true,
    exportResolution: "720p",
  },
  pro: {
    maxWorkspaces: 50,
    maxDiagramsPerWorkspace: 50,
    maxNodesPerDiagram: 150,
    dailySimulations: 300,
    monthlyAiPrompts: 60,
    watermark: false,
    exportResolution: "1080p",
  },
};

function normalizeEmail(email?: string | null): string {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

export function isProOwnerEmail(email?: string | null): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length > 0 && PRO_OWNER_EMAILS.includes(normalized);
}

/**
 * Resolves the effective plan for a user.
 *
 * Order of precedence:
 * 1. Explicit `user.plan` from the backend (future-proofing).
 * 2. Centralized owner allowlist (current Pro unlock mechanism).
 * 3. Free.
 */
export function resolvePlan(user?: PlanEligibleUser | null): Plan {
  if (!user) return "free";
  if (user.plan === "pro") return "pro";
  if (user.plan === "free") return "free";
  return isProOwnerEmail(user.email) ? "pro" : "free";
}

export function getPlanLimits(user?: PlanEligibleUser | null): PlanLimits {
  return PLAN_LIMITS[resolvePlan(user)];
}
