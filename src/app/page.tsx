import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Compass,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Scale,
} from "lucide-react";
import { ArticleCard } from "@/components/blog/article-card";
import { CtaBanner } from "@/components/sections/cta-banner";
import { HomeHero } from "@/components/sections/home-hero";
import { DomainIcon } from "@/components/ui/domain-icon";
import { Reveal } from "@/components/ui/reveal";
import { getAllExpertises } from "@/content/expertises";
import {
  APPROACH_STEPS,
  CORE_VALUES,
  INSTITUTIONAL_DETAILS,
  MEDIA_ASSETS,
  PUBLIC_AUDIENCES,
  SITE_IDENTITY,
} from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";
import { getLatestArticles } from "@/services/articles";

export const metadata = buildPageMetadata({
  title: "Avocat — Barreau du Lualaba",
  description: SITE_IDENTITY.shortDescription,
  path: "/",
});

const VALUE_ICONS = [Scale, HeartHandshake, Compass, Lock] as const;

export default async function HomePage() {
  const expertises = getAllExpertises();
  const latestArticles = await getLatestArticles(3);

  return (
    <>
      <HomeHero />

      {/* Valeurs & engagements */}
      <section className="bg-ivory-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-gold-600">{SITE_IDENTITY.barAssociation}</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-navy-950">
              Une pratique du droit fondée sur la rigueur et l&apos;écoute
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-600">
              {SITE_IDENTITY.leadLawyer} accompagne les{" "}
              {PUBLIC_AUDIENCES.map((a) => a.toLowerCase()).join(", ")} à{" "}
              {SITE_IDENTITY.locationLabel}.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_VALUES.map((value, idx) => {
              const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
              return (
                <Reveal key={value.number} delay={idx * 0.05} className="h-full">
                  <div className="flex h-full flex-col rounded border border-stone-200 bg-ivory-100/60 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-400/70 hover:bg-ivory-50 hover:shadow-[0_12px_28px_rgba(15,31,51,0.06)]">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-gold-200 bg-info-bg text-gold-600">
                        <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="text-xs font-bold tracking-wider text-stone-400">
                        {value.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-navy-950">
                      {value.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                      {value.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Domaines d'intervention */}
      <section className="border-y border-stone-200/80 bg-ivory-100 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <Reveal className="max-w-2xl">
              <p className="eyebrow text-gold-600">Domaines d&apos;intervention</p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-navy-950">
                Six matières juridiques de référence
              </h2>
              <p className="mt-3 text-base text-stone-600">
                Un accompagnement structuré couvrant les principaux enjeux
                juridiques des particuliers et des entreprises à Kolwezi.
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <Link
                href="/expertises"
                className="inline-flex items-center gap-2 rounded border border-stone-300 bg-ivory-50 px-5 py-2.5 text-sm font-semibold text-navy-950 transition-colors hover:border-gold-500 hover:text-gold-600"
              >
                <span>Voir tous les domaines</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {expertises.map((item, idx) => (
              <Reveal key={item.slug} delay={idx * 0.04} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded border border-stone-200 bg-ivory-50 shadow-[0_2px_12px_rgba(15,31,51,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/70 hover:shadow-[0_18px_40px_rgba(15,31,51,0.1)]">
                  <Link
                    href={`/expertises/${item.slug}`}
                    className="relative block aspect-[16/10] overflow-hidden bg-ivory-100"
                  >
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-navy-950/15 to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute top-4 right-4 rounded-sm bg-ivory-50/95 px-2.5 py-1 text-[0.7rem] font-bold tracking-wider text-navy-950 shadow-sm">
                      {item.code}
                    </span>
                    <div className="absolute bottom-4 left-4">
                      <DomainIcon
                        slug={item.slug}
                        size="md"
                        className="border-ivory-50/40 bg-ivory-50/95 text-gold-600 shadow-md group-hover:bg-gold-500 group-hover:text-ivory-50 group-hover:border-gold-500"
                      />
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold text-navy-950">
                      <Link
                        href={`/expertises/${item.slug}`}
                        className="transition-colors group-hover:text-gold-600"
                      >
                        {item.title}
                      </Link>
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                      {item.excerpt}
                    </p>

                    <div className="mt-auto pt-5">
                      <Link
                        href={`/expertises/${item.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-600 transition-colors hover:text-navy-950"
                      >
                        <span>Découvrir ce domaine</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Méthode d'accompagnement */}
      <section className="bg-ivory-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-gold-600">Méthode de travail</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-navy-950">
              Comment se déroule l&apos;accompagnement
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-600">
              Un processus clair en quatre étapes, de la prise de contact au
              suivi régulier de votre dossier.
            </p>
          </div>

          <div className="relative mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div
              className="pointer-events-none hidden lg:block absolute top-11 left-[12%] right-[12%] h-px bg-stone-200"
              aria-hidden="true"
            />
            {APPROACH_STEPS.map((step, idx) => (
              <Reveal key={step.number} delay={idx * 0.05} className="h-full">
                <div className="relative flex h-full flex-col rounded border border-stone-200 bg-ivory-100/60 p-6 transition-colors hover:border-gold-400/70 hover:bg-ivory-50">
                  <span className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-sm bg-navy-950 text-sm font-bold text-ivory-50 shadow-sm ring-4 ring-ivory-50">
                    {step.number}
                  </span>
                  <h3 className="mt-5 font-display text-lg font-bold leading-snug text-navy-950">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                    {step.detail}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Actualités récentes */}
      <section className="border-t border-stone-200/80 bg-ivory-100 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <p className="eyebrow text-gold-600">Publications</p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-navy-950">
                Actualités juridiques
              </h2>
            </Reveal>
            <Reveal delay={0.05}>
              <Link
                href="/actualites"
                className="inline-flex items-center gap-2 text-sm font-semibold text-gold-600 transition-colors hover:text-navy-950"
              >
                <span>Voir toutes les actualités</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          {latestArticles.length > 0 ? (
            <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <Reveal delay={0.06}>
              <div className="mt-12 grid grid-cols-1 overflow-hidden rounded border border-stone-200 bg-ivory-50 lg:grid-cols-12 lg:items-center">
                <div className="relative aspect-[16/10] bg-ivory-100 lg:col-span-5">
                  <Image
                    src={MEDIA_ASSETS.editorialDesk}
                    alt="Espace de rédaction juridique"
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-8 lg:col-span-7 lg:p-10">
                  <p className="eyebrow text-gold-600">Espace éditorial</p>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-navy-950">
                    Les premières publications seront prochainement disponibles.
                  </h3>
                  <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-stone-600">
                    Cette rubrique rassemblera les notes d&apos;analyse et
                    éclairages juridiques publiés par {SITE_IDENTITY.leadLawyer}.
                  </p>
                  <Link
                    href="/actualites"
                    className="mt-6 inline-flex items-center gap-2 rounded border border-stone-300 bg-ivory-50 px-5 py-2.5 text-sm font-semibold text-navy-950 transition-colors hover:border-gold-500 hover:text-gold-600"
                  >
                    <span>Accéder aux actualités</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* Contact rapide */}
      <section className="border-t border-stone-200/80 bg-ivory-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 rounded border border-stone-200 bg-ivory-100/50 p-7 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="eyebrow text-gold-600">Contact</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-navy-950">
                Joindre {SITE_IDENTITY.leadLawyer}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-8">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-info-bg text-gold-600">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Localisation
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy-950">
                    {SITE_IDENTITY.locationLabel}
                  </p>
                  <p className="text-xs text-stone-500">
                    {SITE_IDENTITY.barAssociation}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-info-bg text-gold-600">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Email officiel
                  </p>
                  <a
                    href={`mailto:${SITE_IDENTITY.email}`}
                    className="mt-1 block break-all text-sm font-semibold text-gold-600 hover:underline"
                  >
                    {SITE_IDENTITY.email}
                  </a>
                  <Link
                    href="/contact"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-navy-950"
                  >
                    <span>Formulaire de contact</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-info-bg text-gold-600">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Horaires
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy-950">
                    {INSTITUTIONAL_DETAILS.hours.confirmed &&
                    INSTITUTIONAL_DETAILS.hours.value
                      ? INSTITUTIONAL_DETAILS.hours.value
                      : "Sur accord préalable"}
                  </p>
                  <p className="text-xs text-stone-500">
                    Présentiel, téléphone ou WhatsApp
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner
        secondaryLabel="Découvrir les domaines"
        secondaryHref="/expertises"
      />
    </>
  );
}
