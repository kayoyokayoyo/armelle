import { LegalPageView } from "@/components/sections/legal-page-view";
import { LEGAL_DOCUMENTS } from "@/content/legal";
import { buildPageMetadata } from "@/lib/seo";

const doc = LEGAL_DOCUMENTS["politique-de-confidentialite"];

export const metadata = buildPageMetadata({
  title: doc.title,
  description: doc.intro,
  path: "/politique-de-confidentialite",
});

export default function PolitiqueConfidentialitePage() {
  return <LegalPageView doc={doc} />;
}
