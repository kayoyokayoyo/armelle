import { LegalPageView } from "@/components/sections/legal-page-view";
import { LEGAL_DOCUMENTS } from "@/content/legal";
import { buildPageMetadata } from "@/lib/seo";

const doc = LEGAL_DOCUMENTS.accessibilite;

export const metadata = buildPageMetadata({
  title: doc.title,
  description: doc.intro,
  path: "/accessibilite",
});

export default function AccessibilitePage() {
  return <LegalPageView doc={doc} />;
}
