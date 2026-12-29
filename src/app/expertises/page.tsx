import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CtaBanner } from "@/components/sections/cta-banner";
import { DomainIcon } from "@/components/ui/domain-icon";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { getAllExpertises } from "@/content/expertises";
import { APPROACH_STEPS } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Domaines d'intervention",
  description:
    "Découvrez les six domaines d'intervention de référence : droit pénal, droit civil, droit du travail, droit minier, droit des affaires et droit de la famille.",
  path: "/expertises",
});

export default function ExpertisesPage() {
  const expertises = getAllExpertises();

  return (
    <>
      <PageHero
        eyebrow="Matières juridiques"
        title="Domaines d'intervention"
        description="Présentation structurée des six domaines de référence de Me KABILA MUTEKE ARMEL — Avocat au Barreau du Lualaba à Kolwezi."
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Domaines d'intervention" },
        ]}
      />

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {expertises.map((item, idx) => (
              <Reveal key={item.slug} delay={idx * 0.04} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_14px_rgba(15,31,51,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/70 hover:shadow-[0_18px_40px_rgba(15,31,51,0.1)]">
                  <Link
                    href={`/expertises/${item.slug}`}
                    className="relative block aspect-[16/9] overflow-hidden bg-slate-100"
                  >
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-navy-950/65 via-navy-950/20 to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute top-4 right-4 rounded-full bg-white/95 px-3 py-1 text-[0.7rem] font-bold tracking-wider text-navy-950 shadow-sm">
                      {item.code}
                    </span>
                    <div className="absolute bottom-4 left-5 flex items-center gap-3">
                      <DomainIcon
                        slug={item.slug}
                        size="md"
                        className="border-white/40 bg-white/95 text-gold-600 shadow-md group-hover:bg-gold-500 group-hover:text-white group-hover:border-gold-500"
                      />
                      <h2 className="font-display text-2xl font-bold text-white drop-shadow-sm">
                        {item.title}
                      </h2>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <p className="text-base font-medium leading-relaxed text-slate-700">
                      {item.excerpt}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {item.subdomains.slice(0, 4).map((sub) => (
                        <span
                          key={sub}
                          className="rounded-lg border border-slate-200 bg-[#f4f7fa] px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 mt-7">
                      <Link
                        href={`/expertises/${item.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-600 transition-colors hover:text-navy-950"
                      >
                        <span>Consulter la fiche complète</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                      <Link
                        href={`/consultation?domaine=${encodeURIComponent(item.title)}`}
                        className="rounded-lg bg-[#f4f7fa] px-3 py-1.5 text-xs font-semibold text-navy-950 transition-colors hover:bg-blue-50 hover:text-gold-600"
                      >
                        Consultation
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-[#f4f7fa] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-gold-600">Méthode commune</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-navy-950">
              Une même rigueur à chaque étape
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {APPROACH_STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_rgba(15,31,51,0.03)]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy-950 text-xs font-bold text-white">
                  {step.number}
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-navy-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
