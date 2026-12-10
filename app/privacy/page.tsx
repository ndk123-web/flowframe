import LegalPage from "@/components/LegalPage";
import { PRIVACY_POLICY } from "@/content/legal";

export default function PrivacyPage() {
  return <LegalPage content={PRIVACY_POLICY} badgeText="Privacy Policy" />;
}
