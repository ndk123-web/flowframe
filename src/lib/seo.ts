import type { Metadata } from "next";

export const SITE_NAME = "FlowFrame";

export const BASE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://flowframe.ndkdev.tech"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = "/app-1.png";

/**
 * Stable content modification date for sitemap generation.
 * Update this when shipping meaningful content/page updates rather than using new Date().
 */
export const SITE_LAST_MODIFIED = new Date("2026-12-09T00:00:00.000Z");

export const CORE_KEYWORDS = [
  "system design simulator",
  "distributed systems simulator",
  "system design tool",
  "architecture diagram simulator",
  "interactive system design",
  "system design interview practice",
  "backend architecture visualizer",
  "request flow simulator",
  "load balancer simulator",
  "cache aside redis postgres",
  "api gateway simulator",
  "message queue pub sub",
  "FlowFrame",
];

export interface ScenarioSeoEntry {
  canonicalId: string;
  title: string;
  description: string;
  keywords: string[];
}

export const CANONICAL_SCENARIO_IDS = [
  "simple-load-balancer",
  "simple-cache",
  "simple-api-gateway",
  "simple-valet-key",
  "event-driven",
  "simple-message-queue",
] as const;

export const SCENARIO_SEO_META: Record<string, ScenarioSeoEntry> = {
  "simple-load-balancer": {
    canonicalId: "simple-load-balancer",
    title: "Load Balancer Simulator — Round-Robin & Health Check Flow | FlowFrame",
    description:
      "Interactive load balancer simulation showing how incoming HTTP requests are distributed across backend servers using Round-Robin routing, failover, and horizontal scaling.",
    keywords: [
      "load balancer simulator",
      "how load balancing works",
      "round robin load balancer",
      "system design load balancer",
      "horizontal scaling diagram",
    ],
  },
  "load-balancer": {
    canonicalId: "simple-load-balancer",
    title: "Load Balancer Simulator — Round-Robin & Health Check Flow | FlowFrame",
    description:
      "Interactive load balancer simulation showing how incoming HTTP requests are distributed across backend servers using Round-Robin routing, failover, and horizontal scaling.",
    keywords: ["load balancer simulator", "how load balancing works", "round robin load balancer"],
  },
  "simple-cache": {
    canonicalId: "simple-cache",
    title: "Cache-Aside Pattern Simulator (Redis + PostgreSQL) | FlowFrame",
    description:
      "Visualize Redis cache hits, cache misses, PostgreSQL database fallbacks, and cache population step-by-step in an interactive system design simulation.",
    keywords: [
      "cache aside pattern",
      "redis caching simulator",
      "cache hit vs miss",
      "redis postgres architecture",
      "system design caching",
    ],
  },
  "cache-aside": {
    canonicalId: "simple-cache",
    title: "Cache-Aside Pattern Simulator (Redis + PostgreSQL) | FlowFrame",
    description:
      "Visualize Redis cache hits, cache misses, PostgreSQL database fallbacks, and cache population step-by-step in an interactive system design simulation.",
    keywords: ["cache aside pattern", "redis caching simulator", "cache hit vs miss"],
  },
  "simple-api-gateway": {
    canonicalId: "simple-api-gateway",
    title: "API Gateway Routing & Microservices Simulation | FlowFrame",
    description:
      "Simulate API Gateway path routing, reverse proxy forwarding, caching integration, and backend microservices request flows frame-by-frame.",
    keywords: [
      "api gateway simulator",
      "api gateway vs load balancer",
      "microservices routing",
      "reverse proxy architecture",
      "system design api gateway",
    ],
  },
  "api-gateway": {
    canonicalId: "simple-api-gateway",
    title: "API Gateway Routing & Microservices Simulation | FlowFrame",
    description:
      "Simulate API Gateway path routing, reverse proxy forwarding, caching integration, and backend microservices request flows frame-by-frame.",
    keywords: ["api gateway simulator", "microservices routing", "reverse proxy architecture"],
  },
  "simple-valet-key": {
    canonicalId: "simple-valet-key",
    title: "Valet Key Pattern Simulator (Signed URL Direct Upload) | FlowFrame",
    description:
      "Interactive Valet Key architecture simulation. Watch a client request a pre-signed URL from an auth server and upload files directly to cloud object storage.",
    keywords: [
      "valet key pattern",
      "signed url upload",
      "direct to s3 upload architecture",
      "cloud storage offload",
      "system design file upload",
    ],
  },
  "valet-key": {
    canonicalId: "simple-valet-key",
    title: "Valet Key Pattern Simulator (Signed URL Direct Upload) | FlowFrame",
    description:
      "Interactive Valet Key architecture simulation. Watch a client request a pre-signed URL from an auth server and upload files directly to cloud object storage.",
    keywords: ["valet key pattern", "signed url upload", "direct to s3 upload architecture"],
  },
  "event-driven": {
    canonicalId: "event-driven",
    title: "Event-Driven Pub/Sub Fan-Out Architecture Simulator | FlowFrame",
    description:
      "Simulate how a Pub/Sub broker broadcasts domain events in parallel to decoupled subscriber microservices in an event-driven architecture.",
    keywords: [
      "event driven architecture",
      "pub sub simulator",
      "pub sub fan out",
      "message broker system design",
      "decoupled microservices",
    ],
  },
  "simple-pub-sub": {
    canonicalId: "event-driven",
    title: "Event-Driven Pub/Sub Fan-Out Architecture Simulator | FlowFrame",
    description:
      "Simulate how a Pub/Sub broker broadcasts domain events in parallel to decoupled subscriber microservices in an event-driven architecture.",
    keywords: ["event driven architecture", "pub sub simulator", "pub sub fan out"],
  },
  "pub-sub": {
    canonicalId: "event-driven",
    title: "Event-Driven Pub/Sub Fan-Out Architecture Simulator | FlowFrame",
    description:
      "Simulate how a Pub/Sub broker broadcasts domain events in parallel to decoupled subscriber microservices in an event-driven architecture.",
    keywords: ["event driven architecture", "pub sub simulator", "pub sub fan out"],
  },
  "simple-event-driven": {
    canonicalId: "event-driven",
    title: "Event-Driven Pub/Sub Fan-Out Architecture Simulator | FlowFrame",
    description:
      "Simulate how a Pub/Sub broker broadcasts domain events in parallel to decoupled subscriber microservices in an event-driven architecture.",
    keywords: ["event driven architecture", "pub sub simulator", "pub sub fan out"],
  },
  "simple-message-queue": {
    canonicalId: "simple-message-queue",
    title: "Message Queue & Async Worker Pipeline Simulator | FlowFrame",
    description:
      "Visualize asynchronous task buffering with a FIFO message queue, competing consumer workers, load leveling, and PostgreSQL persistence.",
    keywords: [
      "message queue system design",
      "async worker queue simulator",
      "competing consumers pattern",
      "rabbitmq architecture simulation",
      "load leveling queue",
    ],
  },
  "message-queue": {
    canonicalId: "simple-message-queue",
    title: "Message Queue & Async Worker Pipeline Simulator | FlowFrame",
    description:
      "Visualize asynchronous task buffering with a FIFO message queue, competing consumer workers, load leveling, and PostgreSQL persistence.",
    keywords: ["message queue system design", "async worker queue simulator", "competing consumers pattern"],
  },
};

export interface TopicSeoEntry {
  title: string;
  description: string;
  keywords: string[];
}

export const TOPIC_SEO_META: Record<string, TopicSeoEntry> = {
  "load-balancers": {
    title: "How Load Balancers Work — Interactive System Design Guide | FlowFrame",
    description:
      "Master Load Balancing with an interactive simulation. Learn Round-Robin vs IP Hash routing, health checks, failover, and horizontal scaling.",
    keywords: [
      "how load balancers work",
      "load balancing algorithms",
      "round robin vs ip hash",
      "system design load balancer tutorial",
    ],
  },
  "cache-aside": {
    title: "Cache-Aside Pattern Explained (Redis + Database) | FlowFrame",
    description:
      "Interactive tutorial on the Cache-Aside pattern. Understand cache hits vs misses, PostgreSQL fallback, TTL invalidation, and thundering herd mitigation.",
    keywords: [
      "cache aside pattern explained",
      "redis caching tutorial",
      "cache hit vs cache miss",
      "database caching strategies",
    ],
  },
  "api-gateways": {
    title: "API Gateway Architecture & Routing Explained | FlowFrame",
    description:
      "Interactive guide to API Gateways. Learn path-based routing, reverse proxying, SSL termination, rate limiting, and microservices entry points.",
    keywords: [
      "what is an api gateway",
      "api gateway system design",
      "api gateway routing tutorial",
      "microservices api gateway",
    ],
  },
  "valet-key": {
    title: "Valet Key Pattern — Direct Cloud Storage Uploads Explained | FlowFrame",
    description:
      "Learn the Valet Key pattern interactively. See how pre-signed URLs offload large file uploads directly from clients to S3/object storage.",
    keywords: [
      "valet key pattern explained",
      "pre signed url architecture",
      "direct upload to s3 system design",
      "cloud storage upload pattern",
    ],
  },
  "message-queues": {
    title: "Message Queues & Asynchronous Workers Explained | FlowFrame",
    description:
      "Interactive tutorial on Message Queues. Learn how FIFO queues buffer traffic spikes, decouple producers, and distribute jobs across worker fleets.",
    keywords: [
      "message queue explained",
      "asynchronous processing system design",
      "competing consumers pattern",
      "pub sub vs message queue",
    ],
  },
  "pub-sub": {
    title: "Pub/Sub Messaging & Event Fan-Out Explained | FlowFrame",
    description:
      "Interactive guide to Publish-Subscribe (Pub/Sub) architecture. Learn topic channels, parallel event fan-out, and decoupled event-driven microservices.",
    keywords: [
      "pub sub architecture explained",
      "publish subscribe pattern",
      "event driven microservices tutorial",
      "event fan out pattern",
    ],
  },
};

interface BuildMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
  type?: "website" | "article";
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  noIndex = false,
  type = "website",
}: BuildMetadataOptions): Metadata {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${BASE_URL}${normalizedPath === "/" ? "" : normalizedPath}`;

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type,
      url: canonicalUrl,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — Interactive System Design & Distributed Systems Simulator`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
            googleBot: {
              index: false,
              follow: false,
            },
          },
        }
      : {}),
  };
}
