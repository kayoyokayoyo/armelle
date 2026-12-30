import Link from "next/link";
import { ArrowRight, FileSearch, Lock, MessageSquareText, ShieldCheck } from "lucide-react";
import { ConsultationWizard } from "@/components/forms/consultation-wizard";
import { SITE_IDENTITY } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Demande de consultation",
  description: `Soumettez une demande de consultation préalable auprès de ${SITE_IDENTITY.name} — ${SITE_IDENTITY.barAssociation}.`,
  path: "/consultation",
});

const CONSULTATION_INFO = [
  {
    icon: FileSearch,
    title: "Examen préalable",
    text: "Votre situation est étudiée de manière confidentielle avant toute prise de contact.",
  },
  {
    icon: MessageSquareText,
    title: "Modalités claires",
    text: "Les modalités d'échange et les honoraires vous sont précisés avant tout engagement.",
  },
  {
    icon: ShieldCheck,
    title: "Suivi sécurisé",
    text: "Un numéro de référence vous est remis pour suivre l'avancement de votre demande.",
  },
] as const;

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
    <div className="bg-[#F4F7FA] pt-[76px]">
      <section className="relative overflow-hidden bg-[#122126] py-14 text-white md:py-20">
        <div
          className="pointer-events-none absolute inset-0 bg-legal-grid opacity-40"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <p className="eyebrow text-[#A9C7E6]">Consultation</p>
          <h1 className="font-display mt-2.5 text-[2.15rem] leading-[1.12] font-bold text-white md:text-[2.8rem]">
            Demande de consultation
          </h1>
          <div className="gold-rule mt-4" aria-hidden="true" />
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
            Décrivez brièvement votre situation. Les modalités d&apos;échange et les
            honoraires vous sont communiqués après examen préalable.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-5 py-12 md:px-8 md:py-16 lg:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-[0_6px_24px_rgba(18,33,38,0.04)] sm:p-8 lg:p-10">
              <ConsultationWizard initialDomain={domaine} />
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-[0_6px_24px_rgba(18,33,38,0.04)] sm:p-7">
              <p className="eyebrow text-[#245488]">Déroulement</p>
              <h2 className="font-display mt-1.5 text-xl font-bold text-[#122126]">
                Comment cela fonctionne ?
              </h2>

              <div className="mt-6 space-y-5">
                {CONSULTATION_INFO.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3.5">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F7FA] text-[#2E68A6]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-sans text-sm font-semibold text-[#122126]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#4A5A6B]">
                          {item.text}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-[#E4EAF1] pt-5 text-xs text-[#4A5A6B]">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#2E68A6]" aria-hidden="true" />
                <span>Toutes les informations transmises restent confidentielles.</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-[0_4px_16px_rgba(18,33,38,0.03)] sm:p-7">
              <h3 className="font-display text-lg font-bold text-[#122126]">
                Déjà soumis une demande ?
              </h3>
              <p className="mt-1.5 text-sm text-[#4A5A6B]">
                Consultez l&apos;avancement de votre dossier à l&apos;aide de votre numéro de référence.
              </p>
              <Link
                href="/suivi"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2E68A6] transition-colors hover:text-[#122126]"
              >
                <span>Suivre ma demande</span>
                <ArrowRight className="h-4 w-4 text-[#2E68A6]" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
