import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign Up | FlowFrame",
  description: "Create a free FlowFrame account to save and share distributed system diagrams.",
  path: "/signup",
  noIndex: true,
});

export default function SignUpLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
