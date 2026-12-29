import { LegalPageView } from "@/components/sections/legal-page-view";
import { LEGAL_DOCUMENTS } from "@/content/legal";
import { buildPageMetadata } from "@/lib/seo";

const doc = LEGAL_DOCUMENTS["conditions-utilisation"];

export const metadata = buildPageMetadata({
  title: doc.title,
  description: doc.intro,
  path: "/conditions-utilisation",
});

export default function ConditionsUtilisationPage() {
  return <LegalPageView doc={doc} />;
}
