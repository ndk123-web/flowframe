import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "System Design Scenarios & Architecture Simulations Library | FlowFrame",
  description:
    "Explore pre-configured interactive system design scenarios: Round-Robin Load Balancing, Redis + PostgreSQL Cache-Aside, API Gateway routing, Valet Key direct uploads, Event-Driven Pub/Sub, and Message Queues.",
  path: "/scenarios",
  keywords: [
    "system design scenarios",
    "distributed architecture examples",
    "load balancer cache api gateway examples",
    "system design templates",
  ],
});

export default function ScenariosLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
