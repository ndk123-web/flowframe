import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import ToastContainer from "@/components/Toast";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import SessionExpiredModal from "@/components/SessionExpiredModal";
import FeedbackWidget from "@/components/FeedbackWidget";
import SimulationFeedbackNotification from "@/components/SimulationFeedbackNotification";
import { TooltipProvider } from "@/components/ui/tooltip";
import { JsonLd } from "@/components/JsonLd";
import {
  BASE_URL,
  CORE_KEYWORDS,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
} from "@/lib/seo";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: `${SITE_NAME} — Interactive System Design & Distributed Systems Simulator`,
    template: "%s",
  },
  description:
    "Interactive system design simulator and architecture visualizer. Design backend systems, simulate load balancers, Redis cache-aside, API gateways, message queues, and pub/sub request flows frame-by-frame.",
  keywords: CORE_KEYWORDS,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    type: "website",
    url: BASE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Interactive System Design & Distributed Systems Simulator`,
    description:
      "Design backend architectures on a visual canvas or Architecture DSL and simulate distributed request flows frame-by-frame.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "FlowFrame Interactive System Design Simulator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Interactive System Design & Distributed Systems Simulator`,
    description:
      "Design backend architectures and simulate load balancers, Redis caches, API gateways, and message queues frame-by-frame.",
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "FlowFrame",
  },
  icons: {
    icon: [
      { url: "/logo/flow-frame-dark.png" },
      {
        url: "/logo/flow-frame-dark.png",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    shortcut: "/logo/flow-frame-light.png",
    apple: "/logo/flow-frame-light.png",
  },
  verification: {
    google: "wGPEG09WnWZRHgiShZe_c3bTAi9hh8dr7JsLqIXb0Fg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var raw = localStorage.getItem('flowframe-theme');
                  var theme = 'light';
                  if (raw) {
                    try {
                      var parsed = JSON.parse(raw);
                      if (parsed && parsed.state && parsed.state.theme) {
                        theme = parsed.state.theme;
                      } else if (raw === 'light' || raw === 'dark') {
                        theme = raw;
                      }
                    } catch (e) {
                      if (raw === 'light' || raw === 'dark') theme = raw;
                    }
                  }
                  document.documentElement.setAttribute('data-theme', theme);
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                  document.documentElement.style.colorScheme = theme;
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <TooltipProvider>
          {children}
          <ToastContainer />
          <PWAInstallPrompt />
          <SessionExpiredModal />
          <SimulationFeedbackNotification />
          <FeedbackWidget />
        </TooltipProvider>
        <Analytics />
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE_NAME,
              url: BASE_URL,
              description:
                "Interactive system design simulator and distributed systems learning platform.",
            },
            {
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: SITE_NAME,
              applicationCategory: "DeveloperApplication",
              operatingSystem: "Web",
              url: BASE_URL,
              image: `${BASE_URL}${DEFAULT_OG_IMAGE}`,
              description:
                "Design distributed architectures visually or with DSL and simulate load balancers, Redis cache-aside, API gateways, message queues, and pub/sub flows frame-by-frame.",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
            },
          ]}
        />
      </body>

      <GoogleAnalytics gaId="G-DZ9W53N39V" />
    </html>
  );
}
