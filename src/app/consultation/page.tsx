import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { ConsultationWizard } from "@/components/forms/consultation-wizard";
import { PageHero } from "@/components/ui/page-hero";
import { SITE_IDENTITY } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Demander une consultation",
  description: `Soumettez une demande de consultation préalable à ${SITE_IDENTITY.leadLawyer} — Avocat au ${SITE_IDENTITY.barAssociation}.`,
  path: "/consultation",
});

interface ConsultationPageProps {
  searchParams: Promise<{
    domaine?: string;
  }>;
}

export default async function ConsultationPage({
  searchParams,
}: ConsultationPageProps) {
  const { domaine } = await searchParams;

  return (
    <>
      <PageHero
        eyebrow="Examen préalable"
        title="Demander une consultation"
        description="Présentez brièvement votre situation. Chaque demande est examinée par l'avocat avant toute confirmation d'échange."
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Demander une consultation" },
        ]}
      />

      <section className="bg-ivory-50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="rounded border border-stone-200 bg-ivory-50 p-6 shadow-[0_12px_32px_rgba(15,31,51,0.06)] sm:p-10">
                <ConsultationWizard initialDomain={domaine} />
              </div>
            </div>

            <aside className="space-y-5 lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded border border-stone-200 bg-ivory-100/70 p-6">
                <div className="flex items-center gap-2.5 text-navy-950">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-info-bg text-gold-600">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 className="eyebrow text-gold-600">À savoir</h2>
                </div>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    <span>
                      Examen préalable par{" "}
                      <strong className="font-semibold text-navy-950">
                        {SITE_IDENTITY.leadLawyer}
                      </strong>
                      .
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    <span>
                      Consultation en présentiel à {SITE_IDENTITY.city}, par
                      téléphone ou par WhatsApp selon accord.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    <span>
                      Les honoraires sont communiqués après examen, sans
                      confirmation automatique.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="rounded border border-gold-200 bg-info-bg p-5">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                  <h2 className="eyebrow text-navy-950">Confidentialité</h2>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                  Ne transmettez pas de pièces confidentielles ou de données
                  sensibles via ce formulaire public.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
