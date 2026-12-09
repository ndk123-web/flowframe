import { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { BASE_URL, buildPageMetadata, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "How Web Servers, HTTP APIs & Endpoints Work — Interactive Lab | FlowFrame",
  description:
    "Interactive HTTP & Web Server playground. Test GET, POST, PUT, PATCH, and DELETE requests, inspect status codes, headers, and learn how backend servers route API calls.",
  path: "/learn/server",
  keywords: [
    "how web servers work",
    "http methods interactive",
    "rest api simulator",
    "http status codes and headers",
    "backend server basics",
  ],
  type: "article",
});

export default function LearnServerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: "How Web Servers & HTTP APIs Work",
          description:
            "Interactive HTTP & Web Server simulation covering GET, POST, PUT, PATCH, DELETE methods, headers, and status codes.",
          url: `${BASE_URL}/learn/server`,
          learningResourceType: "Interactive Lab",
          provider: {
            "@type": "Organization",
            name: SITE_NAME,
            url: BASE_URL,
          },
        }}
      />
    </>
  );
}
