import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllExpertises } from "@/content/expertises";
import { SITE_IDENTITY } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Domaines de droit",
  description:
    "Découvrez les sept domaines d'intervention de KMA Légal : droit pénal, droit civil, droit du travail, droit minier, droit des affaires, droit de la famille et droit médical.",
  path: "/expertises",
});

const STEPS = [
  {
    number: "1",
    title: "Demande",
    description: "Soumettez votre demande en ligne.",
  },
  {
    number: "2",
    title: "Examen préalable",
    description: "Analyse attentive de votre situation.",
  },
  {
    number: "3",
    title: "Modalités et honoraires",
    description: "Communiqués après examen.",
  },
] as const;

export default function ExpertisesPage() {
  const expertises = getAllExpertises();

  return (
    <div className="bg-[#F4F7FA] pt-[72px]">
      <section className="relative bg-[#122126] py-14 text-center text-white md:py-20">
        <div className="mx-auto max-w-[1120px] px-5 md:px-8 lg:px-6">
          <div className="gold-rule mx-auto mb-4" aria-hidden="true" />
          <h1 className="font-display text-[2rem] leading-[1.15] font-bold text-white md:text-[2.5rem] lg:text-[3rem]">
            Nos domaines de droit
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-white/85">
            Sept matières juridiques de référence accompagnées avec rigueur,
            écoute et confidentialité par {SITE_IDENTITY.name}.
          </p>
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#2E68A6]/75 to-transparent"
          aria-hidden="true"
        />
      </section>

      <section className="mx-auto max-w-[1120px] px-5 py-12 md:px-8 md:py-16 lg:px-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {expertises.map((item) => (
            <article
              key={item.slug}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E4EAF1] bg-white shadow-[0_2px_10px_rgba(18,33,38,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2E68A6]/50 hover:shadow-[0_12px_28px_rgba(18,33,38,0.1)]"
            >
              <Link
                href={`/expertises/${item.slug}`}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-[#F4F7FA]"
              >
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#122126]/60 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-xl font-bold text-[#122126]">
                  <Link
                    href={`/expertises/${item.slug}`}
                    className="transition-colors hover:text-[#2E68A6]"
                  >
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4A5A6B]">
                  {item.excerpt}
                </p>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#E4EAF1] pt-4 mt-5">
                  <Link
                    href={`/expertises/${item.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#2E68A6] transition-colors hover:text-[#122126]"
                  >
                    <span>Voir le détail</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/consultation?domaine=${encodeURIComponent(item.title)}`}
                    className="inline-flex min-h-[44px] items-center rounded-lg bg-[#F4F7FA] px-3.5 text-sm font-semibold text-[#122126] transition-colors hover:bg-[#2E68A6] hover:text-white"
                  >
                    Consultation
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pb-12 md:px-8 md:pb-16 lg:px-6">
        <div className="text-center">
          <h2 className="font-display text-[1.5rem] font-bold text-[#122126] md:text-[1.75rem]">
            Une même rigueur à chaque étape
          </h2>
          <div className="section-rule mx-auto mt-2.5" aria-hidden="true" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="flex items-start gap-4 rounded-xl border border-[#E4EAF1] bg-white p-5"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2E68A6] text-sm font-bold text-white">
                {step.number}
              </span>
              <div>
                <h3 className="text-base font-bold text-[#122126]">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm text-[#4A5A6B]">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pb-14 md:px-8 md:pb-20 lg:px-6">
        <div className="relative overflow-hidden rounded-xl border border-[#2E68A6]/40 bg-[#122126] px-6 py-12 text-center text-white md:px-12">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#2E68A6] to-transparent"
            aria-hidden="true"
          />
          <h2 className="font-display text-[1.6rem] font-bold text-white md:text-[2rem]">
            Besoin d&apos;un accompagnement juridique ?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-base text-white/85">
            Décrivez brièvement votre situation pour un examen préalable en toute
            confidentialité.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/consultation"
              className="btn-primary w-full sm:w-auto sm:min-w-[240px]"
            >
              <span>Demander une consultation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/contact" className="btn-brand w-full sm:w-auto">
              Nous contacter
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
