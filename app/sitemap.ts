import { MetadataRoute } from "next";
import { LEARN_TOPICS } from "@/learn/topics";
import { GLOSSARY_TERMS } from "@/learn/glossaryTerms";
import {
  BASE_URL,
  CANONICAL_SCENARIO_IDS,
  SITE_LAST_MODIFIED,
} from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Public indexable static routes (excludes authenticated/utility routes)
  const staticRoutes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/workspace", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/scenarios", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/learn", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/learn/glossary", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/learn/server", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/docs", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/pricing", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/refund", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  const staticSitemaps = staticRoutes.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified: SITE_LAST_MODIFIED,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  // Canonical interactive scenarios
  const scenarioSitemaps = CANONICAL_SCENARIO_IDS.map((id) => ({
    url: `${BASE_URL}/scenarios/${id}`,
    lastModified: SITE_LAST_MODIFIED,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  // Interactive learn topics derived directly from LEARN_TOPICS
  const topicSitemaps = LEARN_TOPICS.map((topic) => ({
    url: `${BASE_URL}/learn/${topic.id}`,
    lastModified: SITE_LAST_MODIFIED,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  // Systems glossary terms derived directly from GLOSSARY_TERMS
  const glossarySitemaps = GLOSSARY_TERMS.map((term) => ({
    url: `${BASE_URL}/learn/glossary/${term.id}`,
    lastModified: SITE_LAST_MODIFIED,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    ...staticSitemaps,
    ...scenarioSitemaps,
    ...topicSitemaps,
    ...glossarySitemaps,
  ];
}
