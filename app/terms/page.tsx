import LegalPage from "@/components/LegalPage";
import { TERMS_OF_SERVICE } from "@/content/legal";

export default function TermsPage() {
  return <LegalPage content={TERMS_OF_SERVICE} badgeText="Terms of Service" />;
}
