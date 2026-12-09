import { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { BASE_URL, buildPageMetadata, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "FlowFrame Architecture DSL (.flow) & System Design Docs | FlowFrame",
  description:
    "Complete documentation for the FlowFrame Architecture DSL (.flow): syntax reference, Client, Load Balancer, API Gateway, Redis, PostgreSQL, RabbitMQ, and Pub/Sub node specifications.",
  path: "/docs",
  keywords: [
    "flowframe documentation",
    "architecture dsl",
    "system design as code",
    "distributed systems specification",
    "diagram as code simulator",
  ],
  type: "article",
});

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: "FlowFrame Architecture DSL & Simulation Engine Documentation",
          description:
            "Reference documentation for defining distributed system topologies, request flows, routing rules, and caches in FlowFrame.",
          url: `${BASE_URL}/docs`,
          author: {
            "@type": "Organization",
            name: SITE_NAME,
            url: BASE_URL,
          },
        }}
      />
    </>
  );
}
