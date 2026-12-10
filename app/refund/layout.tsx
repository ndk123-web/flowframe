import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Refund Policy | FlowFrame",
  description:
    "Read the FlowFrame Refund Policy covering subscription billing, refund eligibility, cancellations, and how to request a refund.",
  path: "/refund",
  keywords: ["FlowFrame refund", "refund policy", "subscription cancellation"],
});

export default function RefundLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
