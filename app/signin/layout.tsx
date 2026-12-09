import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign In | FlowFrame",
  description: "Sign in to your FlowFrame account to save and manage architecture diagrams.",
  path: "/signin",
  noIndex: true,
});

export default function SignInLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
