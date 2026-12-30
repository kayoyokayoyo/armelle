import Link from "next/link";
import { ArrowRight, Lock, Search } from "lucide-react";
import { ConsultationStatusLookup } from "@/components/forms/consultation-status-lookup";
import { SITE_IDENTITY } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Suivi d'une demande",
  description: `Consultez l'état d'avancement de votre demande de consultation auprès de ${SITE_IDENTITY.name}.`,
  path: "/suivi",
});

interface SuiviPageProps {
  searchParams: Promise<{ ref?: string }>;
}

export default async function SuiviPage({ searchParams }: SuiviPageProps) {
  const { ref } = await searchParams;

  return (
    <div className="bg-[#F6F8FB] pt-[76px]">
      <section className="relative overflow-hidden bg-[#0E1E38] py-14 text-white md:py-20">
        <div
          className="pointer-events-none absolute inset-0 bg-legal-grid opacity-40"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <p className="eyebrow text-[#C5A467]">Suivi confidentiel</p>
          <h1 className="font-display mt-2.5 text-[2.15rem] leading-[1.12] font-bold text-white md:text-[2.8rem]">
            Suivre ma demande
          </h1>
          <div className="gold-rule mt-4" aria-hidden="true" />
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
            Saisissez votre numéro de référence pour consulter l&apos;état d&apos;avancement
            de votre examen préalable en toute discrétion.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[780px] px-5 py-12 md:px-8 md:py-16">
        <div className="rounded-2xl border border-[#E3E8F0] bg-white p-6 shadow-[0_8px_28px_rgba(14,30,56,0.05)] sm:p-8 lg:p-10">
          <div className="mb-7 flex items-start gap-4 border-b border-[#E3E8F0] pb-6">
            <span
              aria-hidden="true"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F6F8FB] text-[#0E1E38]"
            >
              <Search className="h-[18px] w-[18px]" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[#0E1E38] sm:text-2xl">
                Rechercher une référence
              </h2>
              <p className="mt-1 text-sm text-[#5B677B]">
                Format habituel : <span className="font-semibold text-[#0E1E38]">KMA-2026-0001</span>
              </p>
            </div>
          </div>

          <ConsultationStatusLookup initialRef={ref ?? ""} />

          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#E3E8F0] pt-6 sm:flex-row sm:items-center">
            <p className="inline-flex items-center gap-2 text-xs text-[#5B677B]">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#C5A467]" aria-hidden="true" />
              <span>Aucune donnée personnelle n&apos;est affichée publiquement.</span>
            </p>
            <Link
              href="/consultation"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#204A87] transition-colors hover:text-[#0E1E38]"
            >
              <span>Nouvelle demande</span>
              <ArrowRight className="h-4 w-4 text-[#C5A467]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
