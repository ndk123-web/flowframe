import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service | FlowFrame",
  description:
    "Read the FlowFrame Terms of Service covering acceptable use, accounts, intellectual property, payments, disclaimers, and limitation of liability.",
  path: "/terms",
  keywords: ["FlowFrame terms", "terms of service", "acceptable use policy"],
});

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
