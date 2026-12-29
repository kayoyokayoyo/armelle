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
        description="Présentez brièvement votre situation en quatre étapes. Chaque demande est examinée préalablement par l'avocat avant toute confirmation d'échange."
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Demander une consultation" },
        ]}
      />

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_16px_44px_rgba(15,31,51,0.07)] sm:p-10">
                <ConsultationWizard initialDomain={domaine} />
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-6">
                <div className="flex items-center gap-2.5 text-navy-950">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gold-600">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="eyebrow text-gold-600">
                    Règles de la consultation
                  </h2>
                </div>
                <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    <span>
                      Chaque demande est examinée préalablement par{" "}
                      <strong className="font-semibold text-navy-950">
                        {SITE_IDENTITY.leadLawyer}
                      </strong>
                      .
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    <span>
                      Les honoraires sont communiqués après examen de la
                      demande. Aucun tarif forfaitaire n&apos;est affiché sur le
                      site.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    <span>
                      Selon accord, la consultation peut avoir lieu en
                      présentiel (à {SITE_IDENTITY.city}), par téléphone ou par
                      WhatsApp.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    <span>
                      L&apos;envoi de cette demande ne constitue pas une
                      confirmation automatique ni la création d&apos;une relation
                      avocat-client.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-blue-200/70 bg-[#f4f7fa] p-6">
                <div className="flex items-center gap-2.5">
                  <Lock className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                  <h2 className="eyebrow text-navy-950">Confidentialité</h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Merci de ne pas communiquer de pièces confidentielles ou de
                  données sensibles via ce formulaire public.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
