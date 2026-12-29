import { PageHero } from "@/components/ui/page-hero";
import type { LegalDocument } from "@/content/legal";

interface LegalPageViewProps {
  doc: LegalDocument;
}

export function LegalPageView({ doc }: LegalPageViewProps) {
  return (
    <>
      <PageHero
        eyebrow={doc.eyebrow}
        title={doc.title}
        description={doc.intro}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: doc.title },
        ]}
      />

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="space-y-6">
            {doc.sections.map((section, idx) => (
              <section
                key={section.id}
                id={section.id}
                className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 sm:p-8"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-gold-600">
                    0{idx + 1}
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-950">
                    {section.heading}
                  </h2>
                </div>
                <div className="mt-4 space-y-3.5 text-sm sm:text-base leading-relaxed text-slate-600">
                  {section.paragraphs.map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
