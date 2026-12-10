import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Checkout Confirmation | FlowFrame",
  description:
    "Confirm your FlowFrame Pro checkout and review your order summary.",
  path: "/billing/success",
  noIndex: true,
});

export default function BillingSuccessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
