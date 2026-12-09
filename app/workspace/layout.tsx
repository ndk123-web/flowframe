import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Interactive System Design Sandbox & Architecture Simulator | FlowFrame",
  description:
    "Design custom distributed architectures from scratch using drag-and-drop nodes or Architecture DSL. Simulate clients, load balancers, servers, Redis caches, PostgreSQL, API gateways, message queues, and pub/sub.",
  path: "/workspace",
  keywords: [
    "system design sandbox",
    "architecture diagram simulator",
    "distributed systems canvas",
    "interactive backend architecture tool",
    "system design diagram tool online",
  ],
});

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
