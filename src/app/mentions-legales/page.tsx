import { LegalPageView } from "@/components/sections/legal-page-view";
import { LEGAL_DOCUMENTS } from "@/content/legal";
import { buildPageMetadata } from "@/lib/seo";

const doc = LEGAL_DOCUMENTS["mentions-legales"];

export const metadata = buildPageMetadata({
  title: doc.title,
  description: doc.intro,
  path: "/mentions-legales",
});

export default function MentionsLegalesPage() {
  return <LegalPageView doc={doc} />;
}
