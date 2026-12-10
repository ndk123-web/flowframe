import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Pricing — Free & Pro Plans | FlowFrame",
  description:
    "Compare FlowFrame Free and Pro plans. Get more workspaces, larger diagrams, higher simulation limits, watermark-free 1080p exports, and more Relay AI credits.",
  path: "/pricing",
  keywords: [
    "FlowFrame pricing",
    "system design simulator pricing",
    "free system design tool",
    "FlowFrame Pro plan",
  ],
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
