import { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import {
  BASE_URL,
  buildPageMetadata,
  CANONICAL_SCENARIO_IDS,
  SCENARIO_SEO_META,
  SITE_NAME,
} from "@/lib/seo";

type Props = {
  children: React.ReactNode;
  params: Promise<{ scenarioId: string }>;
};

export function generateStaticParams() {
  return CANONICAL_SCENARIO_IDS.map((scenarioId) => ({ scenarioId }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { scenarioId } = await params;
  const entry = SCENARIO_SEO_META[scenarioId];
  const canonicalId = entry?.canonicalId || scenarioId;

  return buildPageMetadata({
    title: entry?.title || "Distributed System Scenario Simulation | FlowFrame",
    description:
      entry?.description ||
      "Simulate and visualize distributed system request flows frame-by-frame in real-time.",
    path: `/scenarios/${canonicalId}`,
    keywords: entry?.keywords || [
      "system design simulation",
      "distributed system scenario",
    ],
  });
}

export default async function ScenarioIdLayout({ children, params }: Props) {
  const { scenarioId } = await params;
  const entry = SCENARIO_SEO_META[scenarioId];
  const canonicalId = entry?.canonicalId || scenarioId;
  const url = `${BASE_URL}/scenarios/${canonicalId}`;

  return (
    <>
      {children}
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "LearningResource",
            name: entry?.title || "Distributed System Scenario Simulation",
            description:
              entry?.description ||
              "Interactive distributed system request flow simulation.",
            url,
            learningResourceType: "Interactive Simulation",
            provider: {
              "@type": "Organization",
              name: SITE_NAME,
              url: BASE_URL,
            },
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
                name: "Scenarios",
                item: `${BASE_URL}/scenarios`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: canonicalId.replace(/-/g, " "),
                item: url,
              },
            ],
          },
        ]}
      />
    </>
  );
}
