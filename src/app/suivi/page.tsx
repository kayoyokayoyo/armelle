import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock, Search } from "lucide-react";
import { ConsultationStatusLookup } from "@/components/forms/consultation-status-lookup";
import { MEDIA_ASSETS, SITE_IDENTITY } from "@/content/site";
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
    <div className="bg-[#F4F7FA] pt-[72px]">
      <section className="relative overflow-hidden bg-[#122126] py-14 text-white md:py-20">
        <Image
          src={MEDIA_ASSETS.architectureDetail}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-28"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#122126]/92 via-[#122126]/82 to-[#122126]/65"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1200px] px-5 md:px-8">
          <p className="eyebrow text-[#A9C7E6]">Suivi confidentiel</p>
          <h1 className="font-display mt-2.5 text-[2rem] leading-[1.12] font-bold text-white sm:text-[2.5rem] lg:text-[2.75rem]">
            Suivre ma demande
          </h1>
          <div className="gold-rule mt-4" aria-hidden="true" />
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
            Saisissez votre numéro de référence pour consulter l&apos;état
            d&apos;avancement de votre examen préalable en toute discrétion.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[820px] px-5 py-12 md:px-8 md:py-16">
        <div className="rounded-[20px] border border-[#E4EAF1] bg-white p-6 shadow-[0_2px_12px_rgba(18,33,38,0.05)] sm:p-8 lg:p-10">
          <div className="mb-7 flex items-center gap-4 border-b border-[#E4EAF1] pb-6">
            <span
              aria-hidden="true"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C7DDF2] bg-[#EDF4FB] text-[#2E68A6]"
            >
              <Search className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-[#18293A] sm:text-2xl">
                Rechercher une référence
              </h2>
              <p className="mt-0.5 text-sm text-[#4A5A6B]">
                Format habituel :{" "}
                <span className="font-mono font-semibold text-[#18293A]">
                  KMA-2026-0001
                </span>
              </p>
            </div>
          </div>

          <ConsultationStatusLookup initialRef={ref ?? ""} />

          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#E4EAF1] pt-6 sm:flex-row sm:items-center">
            <p className="inline-flex items-center gap-2 text-xs text-[#4A5A6B]">
              <Lock
                className="h-3.5 w-3.5 shrink-0 text-[#2E68A6]"
                aria-hidden="true"
              />
              <span>
                Aucune donnée personnelle n&apos;est affichée publiquement.
              </span>
            </p>
            <Link
              href="/consultation"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#2E68A6] transition-colors hover:text-[#245488]"
            >
              <span>Nouvelle demande</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
