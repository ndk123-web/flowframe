import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Shared Architecture Diagram | FlowFrame",
  description: "View a shared distributed system architecture diagram in FlowFrame.",
  path: "/share",
  noIndex: true,
});

export default function ShareLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
