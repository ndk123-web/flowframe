import LegalPage from "@/components/LegalPage";
import { REFUND_POLICY } from "@/content/legal";

export default function RefundPage() {
  return <LegalPage content={REFUND_POLICY} badgeText="Refund Policy" />;
}
