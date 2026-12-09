import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Learn System Design & Distributed Systems Interactively | FlowFrame",
  description:
    "Master system design fundamentals through interactive step-by-step simulations. Learn Load Balancers, Redis Cache-Aside, API Gateways, Valet Key uploads, Message Queues, and Pub/Sub.",
  path: "/learn",
  keywords: [
    "learn system design",
    "distributed systems course interactive",
    "system design interview preparation",
    "backend engineering tutorials",
  ],
});

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
