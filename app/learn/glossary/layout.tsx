import { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { GLOSSARY_TERMS } from "@/learn/glossaryTerms";
import { BASE_URL, buildPageMetadata, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "System Design & Backend Engineering Glossary (43+ Terms) | FlowFrame",
  description:
    "Explore 43+ core system design, HTTP, API, database, caching, networking, and distributed architecture terms explained clearly with real-world examples.",
  path: "/learn/glossary",
  keywords: [
    "system design glossary",
    "distributed systems terminology",
    "backend engineering concepts",
    "http redis load balancer api gateway definitions",
  ],
});

export default function GlossaryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DefinedTermSet",
          name: `${SITE_NAME} System Design Glossary`,
          description:
            "Interactive glossary of distributed systems, backend infrastructure, databases, caching, security, and networking concepts.",
          url: `${BASE_URL}/learn/glossary`,
          hasDefinedTerm: GLOSSARY_TERMS.map((item) => ({
            "@type": "DefinedTerm",
            name: item.term,
            description: item.short,
            url: `${BASE_URL}/learn/glossary/${item.id}`,
          })),
        }}
      />
    </>
  );
}
