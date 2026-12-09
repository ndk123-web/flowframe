import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Loading | FlowFrame",
  description: "Loading FlowFrame workspace.",
  path: "/loader",
  noIndex: true,
});

export default function LoaderLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
