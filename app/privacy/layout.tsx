import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy | FlowFrame",
  description:
    "Learn how FlowFrame collects, uses, stores, and protects your account, content, and analytics data, including your GDPR and data subject rights.",
  path: "/privacy",
  keywords: ["FlowFrame privacy", "privacy policy", "data protection", "GDPR"],
});

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
