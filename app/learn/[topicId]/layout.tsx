import { Metadata } from "next";
import { LEARN_TOPICS } from "@/learn/topics";
import { JsonLd } from "@/components/JsonLd";
import { BASE_URL, buildPageMetadata, SITE_NAME, TOPIC_SEO_META } from "@/lib/seo";

type Props = {
  children: React.ReactNode;
  params: Promise<{ topicId: string }>;
};

export function generateStaticParams() {
  return LEARN_TOPICS.map((topic) => ({ topicId: topic.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topicId } = await params;
  const meta = TOPIC_SEO_META[topicId] || {
    title: "Learn Distributed Systems Architectural Patterns | FlowFrame",
    description:
      "Interactive guides and visual step-by-step frame simulations of distributed system architectures.",
    keywords: ["learn system design", "distributed systems patterns"],
  };

  return buildPageMetadata({
    title: meta.title,
    description: meta.description,
    path: `/learn/${topicId}`,
    keywords: meta.keywords,
    type: "article",
  });
}

export default async function LearnTopicLayout({ children, params }: Props) {
  const { topicId } = await params;
  const topic = LEARN_TOPICS.find((t) => t.id === topicId);
  const meta = TOPIC_SEO_META[topicId];
  const url = `${BASE_URL}/learn/${topicId}`;

  return (
    <>
      {children}
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "LearningResource",
            name: topic?.title || meta?.title || "System Design Guide",
            description: topic?.description || meta?.description,
            url,
            educationalLevel: "Beginner to Intermediate",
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
                name: "Learn",
                item: `${BASE_URL}/learn`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: topic?.title || topicId,
                item: url,
              },
            ],
          },
        ]}
      />
    </>
  );
}
