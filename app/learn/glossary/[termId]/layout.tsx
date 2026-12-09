import { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { GLOSSARY_TERMS } from "@/learn/glossaryTerms";
import { BASE_URL, buildPageMetadata, SITE_NAME } from "@/lib/seo";

type Props = {
  children: React.ReactNode;
  params: Promise<{ termId: string }>;
};

export function generateStaticParams() {
  return GLOSSARY_TERMS.map((term) => ({ termId: term.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { termId } = await params;
  const entry = GLOSSARY_TERMS.find((t) => t.id === termId);

  if (!entry) {
    return buildPageMetadata({
      title: "System Design Glossary Term | FlowFrame",
      description:
        "Learn distributed systems, backend architecture, and networking concepts with clear definitions and real-world examples.",
      path: `/learn/glossary/${termId}`,
      type: "article",
    });
  }

  return buildPageMetadata({
    title: `What is ${entry.term}? System Design & ${entry.category} Explained | ${SITE_NAME}`,
    description: `${entry.short} ${entry.long.slice(0, 140)}`,
    path: `/learn/glossary/${entry.id}`,
    keywords: [
      entry.term,
      `what is ${entry.term.toLowerCase()}`,
      `${entry.term.toLowerCase()} system design`,
      entry.category.toLowerCase(),
      ...(entry.related || []).map((r) => r.toLowerCase()),
    ],
    type: "article",
  });
}

export default async function GlossaryTermLayout({ children, params }: Props) {
  const { termId } = await params;
  const entry = GLOSSARY_TERMS.find((t) => t.id === termId);
  const url = `${BASE_URL}/learn/glossary/${termId}`;

  return (
    <>
      {children}
      {entry && (
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "DefinedTerm",
              name: entry.term,
              description: `${entry.short} ${entry.long}`,
              url,
              inDefinedTermSet: `${BASE_URL}/learn/glossary`,
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: BASE_URL,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Learn",
                  item: `${BASE_URL}/learn`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: "Glossary",
                  item: `${BASE_URL}/learn/glossary`,
                },
                {
                  "@type": "ListItem",
                  position: 4,
                  name: entry.term,
                  item: url,
                },
              ],
            },
          ]}
        />
      )}
    </>
  );
}
