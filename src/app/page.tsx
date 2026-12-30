import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Phone,
  Quote,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { HomeTrackingBox } from "@/components/forms/home-tracking-box";
import { Reveal } from "@/components/ui/reveal";
import { getAllExpertises } from "@/content/expertises";
import { INSTITUTIONAL_DETAILS, MEDIA_ASSETS, SITE_IDENTITY } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteUrl } from "@/lib/utils";
import { getLatestArticles } from "@/services/articles";

export const metadata = buildPageMetadata({
  title: "Conseil, assistance et défense",
  description: SITE_IDENTITY.shortDescription,
  path: "/",
});

const WHY_PILLARS = [
  {
    number: "01",
    icon: Lock,
    title: "Confidentialité",
    description:
      "Chaque échange et chaque information confiée sont traités avec la plus stricte discrétion et dans le respect absolu du secret professionnel.",
  },
  {
    number: "02",
    icon: HeartHandshake,
    title: "Écoute",
    description:
      "Une attention réelle portée à votre situation afin d'en mesurer avec justesse les enjeux humains, professionnels et juridiques.",
  },
  {
    number: "03",
    icon: Scale,
    title: "Rigueur",
    description:
      "Chaque dossier bénéficie d'une analyse méthodique pour exposer clairement vos droits, les risques et les options envisageables.",
  },
] as const;

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Demande",
    description:
      "Soumettez votre demande en ligne en précisant le domaine concerné et une synthèse de votre situation.",
  },
  {
    number: "02",
    title: "Examen préalable",
    description:
      "Analyse confidentielle de votre demande afin d'apprécier la nature du besoin et les suites envisageables.",
  },
  {
    number: "03",
    title: "Modalités et honoraires",
    description:
      "Communication transparente des modalités d'échange et des honoraires avant tout engagement.",
  },
] as const;

export default async function HomePage() {
  const expertises = getAllExpertises();
  const latestArticles = await getLatestArticles(3);

  const confirmedPhone = INSTITUTIONAL_DETAILS.phone.confirmed
    ? INSTITUTIONAL_DETAILS.phone.value
    : null;
  const confirmedAddress = INSTITUTIONAL_DETAILS.address.confirmed
    ? INSTITUTIONAL_DETAILS.address.value
    : null;
  const confirmedHours = INSTITUTIONAL_DETAILS.hours.confirmed
    ? INSTITUTIONAL_DETAILS.hours.value
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LegalService",
    name: SITE_IDENTITY.name,
    description: SITE_IDENTITY.shortDescription,
    url: getSiteUrl(),
    email: SITE_IDENTITY.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE_IDENTITY.city,
      addressRegion: SITE_IDENTITY.province,
      addressCountry: "CD",
    },
    ...(confirmedPhone ? { telephone: confirmedPhone } : {}),
  };

  return (
    <div className="bg-white pt-[78px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="relative overflow-hidden bg-[#0E1E38] text-white">
        <Image
          src={MEDIA_ASSETS.heroArchitecture}
          alt="Architecture institutionnelle — KMA Légal"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-[0.2]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-legal-grid opacity-50"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E1E38]/80 via-[#0E1E38]/75 to-[#0E1E38]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,rgba(32,74,135,0.38),transparent_60%)]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-[1180px] px-5 pt-20 pb-28 text-center md:px-8 md:pt-24 md:pb-32 lg:px-6 lg:pt-28 lg:pb-36">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#C5A467]/35 bg-[#162B4D]/80 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[#E3CFA3] backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C5A467]" aria-hidden="true" />
            <span>
              {SITE_IDENTITY.barAssociation} · {SITE_IDENTITY.city}
            </span>
          </p>

          <h1 className="font-display mx-auto mt-7 max-w-4xl text-[2.3rem] leading-[1.1] font-bold text-white sm:text-[2.9rem] md:text-[3.45rem] lg:text-[3.9rem]">
            La défense de vos droits,{" "}
            <span className="text-[#E3CFA3]">notre engagement</span>.
          </h1>

          <div className="gold-rule mx-auto mt-6" aria-hidden="true" />

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/84 md:text-[1.1rem]">
            {SITE_IDENTITY.heroIntro}
          </p>

          <div className="mx-auto mt-10 flex max-w-md flex-col gap-3.5 sm:max-w-none sm:flex-row sm:items-center sm:justify-center">
            <Link
              href="/consultation"
              className="btn-primary w-full sm:w-auto"
            >
              <span>Demander une consultation</span>
              <ArrowRight className="h-4 w-4 text-[#E3CFA3]" aria-hidden="true" />
            </Link>
            <a
              href="#domaines"
              className="btn-ghost-light w-full sm:w-auto"
            >
              Découvrir nos domaines
            </a>
          </div>
        </div>
      </section>

      <section className="relative z-10 bg-[#F6F8FB] pb-2">
        <div className="mx-auto -mt-12 max-w-[1180px] px-5 md:px-8 lg:px-6">
          <Reveal y={14}>
            <HomeTrackingBox />
          </Reveal>
        </div>
      </section>

      <section
        id="domaines"
        className="scroll-mt-24 bg-[#F6F8FB] py-20 md:py-24"
      >
        <div className="mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <Reveal className="mx-auto max-w-2xl text-center" y={14}>
            <p className="eyebrow text-[#9E7F43]">Domaines d&apos;intervention</p>
            <h2 className="font-display mt-2.5 text-[1.95rem] font-bold text-[#0E1E38] md:text-[2.4rem]">
              Nos domaines de droit
            </h2>
            <div className="section-rule mx-auto mt-4" aria-hidden="true" />
            <p className="mt-4 text-sm leading-relaxed text-[#5B677B] md:text-base">
              Une pratique rigoureuse et structurée au service des particuliers, des professionnels et des entreprises.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {expertises.map((item, idx) => (
              <Reveal key={item.slug} delay={idx * 0.05} y={16} className="h-full">
                <Link
                  href={`/expertises/${item.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E3E8F0] bg-white shadow-[0_2px_12px_rgba(14,30,56,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#204A87]/40 hover:shadow-[0_18px_36px_rgba(14,30,56,0.09)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E1E38]">
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#0E1E38]/60 via-[#0E1E38]/10 to-transparent transition-opacity duration-300 group-hover:opacity-85"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold text-[#0E1E38] transition-colors group-hover:text-[#204A87]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 mb-5 line-clamp-2 text-sm leading-relaxed text-[#5B677B]">
                      {item.excerpt}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-[#E3E8F0]/80 pt-4 text-sm font-semibold text-[#204A87]">
                      <span>Découvrir</span>
                      <ArrowRight
                        className="h-4 w-4 text-[#C5A467] transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#0E1E38] py-20 text-white md:py-24">
        <div
          className="pointer-events-none absolute inset-0 bg-legal-grid opacity-35"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C5A467]/50 to-transparent"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <Reveal className="mx-auto max-w-2xl text-center" y={14}>
            <p className="eyebrow text-[#C5A467]">Nos engagements</p>
            <h2 className="font-display mt-2.5 text-[1.95rem] font-bold text-white md:text-[2.4rem]">
              Pourquoi KMA Légal ?
            </h2>
            <div className="gold-rule mx-auto mt-4" aria-hidden="true" />
            <p className="mt-4 text-sm leading-relaxed text-white/75 md:text-base">
              Trois principes fondateurs guident chaque dossier qui nous est confié.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
            {WHY_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.title} delay={idx * 0.06} y={16} className="h-full">
                  <div className="group flex h-full flex-col rounded-xl border border-white/10 bg-[#162B4D] p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A467]/45">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-[#C5A467]/35 bg-[#0E1E38] text-[#C5A467]">
                        <Icon className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                      </span>
                      <span className="font-display text-2xl font-bold text-white/15 transition-colors group-hover:text-[#C5A467]/50">
                        {pillar.number}
                      </span>
                    </div>
                    <h3 className="font-display mt-6 text-xl font-bold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/78">
                      {pillar.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-[#E3E8F0] bg-white p-4 shadow-[0_12px_36px_rgba(14,30,56,0.06)] sm:p-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-8">
              <div className="relative lg:col-span-5">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#F6F8FB]">
                  <Image
                    src={MEDIA_ASSETS.kmaPortrait}
                    alt="KMA Légal — Barreau du Lualaba"
                    fill
                    sizes="(max-width: 1023px) 100vw, 40vw"
                    className="object-cover object-top"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#E3E8F0] pt-3.5 text-xs">
                  <span className="font-semibold uppercase tracking-[0.14em] text-[#0E1E38]">
                    {SITE_IDENTITY.barAssociation}
                  </span>
                  <span className="text-[#5B677B]">{SITE_IDENTITY.city}, RDC</span>
                </div>
              </div>

              <div className="mt-8 flex flex-col justify-center lg:col-span-7 lg:mt-0 lg:pr-4">
                <p className="eyebrow text-[#9E7F43]">Présentation</p>
                <h2 className="font-display mt-2.5 text-3xl font-bold leading-tight text-[#0E1E38] sm:text-[2.35rem]">
                  {SITE_IDENTITY.name}
                </h2>
                <p className="mt-1.5 text-sm font-medium text-[#204A87]">
                  {SITE_IDENTITY.tagline}
                </p>

                <div className="gold-rule mt-5" aria-hidden="true" />

                <p className="mt-6 text-base leading-relaxed text-[#5B677B]">
                  Établi à {SITE_IDENTITY.city}, {SITE_IDENTITY.name} accompagne les
                  particuliers, les travailleurs et les entreprises avec une approche
                  juridique rigoureuse, confidentielle et attentive. Chaque situation
                  est examinée avec méthode afin d&apos;offrir des repères clairs avant
                  toute démarche.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link href="/cabinet" className="btn-brand w-full sm:w-auto">
                    <span>En savoir plus</span>
                    <ArrowRight className="h-4 w-4 text-[#C5A467]" aria-hidden="true" />
                  </Link>
                  <Link href="/contact" className="btn-secondary w-full sm:w-auto">
                    Nous contacter
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-[#E3E8F0] bg-[#F6F8FB] py-20 md:py-24">
        <div className="mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <Reveal className="mx-auto max-w-2xl text-center" y={14}>
            <p className="eyebrow text-[#9E7F43]">Parcours client</p>
            <h2 className="font-display mt-2.5 text-[1.95rem] font-bold text-[#0E1E38] md:text-[2.4rem]">
              Comment se déroule une consultation ?
            </h2>
            <div className="section-rule mx-auto mt-4" aria-hidden="true" />
          </Reveal>

          <div className="relative mt-14 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute top-11 left-[16%] right-[16%] h-px bg-gradient-to-r from-[#C5A467]/20 via-[#C5A467]/65 to-[#C5A467]/20"
            />
            {PROCESS_STEPS.map((step, idx) => (
              <Reveal key={step.number} delay={idx * 0.06} y={14} className="h-full">
                <div className="relative flex h-full flex-col items-center rounded-xl border border-[#E3E8F0] bg-white p-7 text-center shadow-[0_2px_12px_rgba(14,30,56,0.03)] transition-colors hover:border-[#C5A467]/60">
                  <span className="relative z-10 inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#C5A467]/60 bg-[#0E1E38] font-display text-lg font-bold text-[#E3CFA3] shadow-sm">
                    {step.number}
                  </span>
                  <h3 className="font-display mt-6 text-xl font-bold text-[#0E1E38]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5B677B]">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-[#9E7F43]">Espace éditorial</p>
              <h2 className="font-display mt-2 text-[1.95rem] font-bold text-[#0E1E38] md:text-[2.4rem]">
                Actualités juridiques
              </h2>
              <div className="section-rule mt-3" aria-hidden="true" />
            </div>
            <Link
              href="/actualites"
              className="link-underline inline-flex min-h-[44px] items-center gap-1.5 text-sm text-[#204A87] transition-colors hover:text-[#0E1E38]"
            >
              <span>Voir les actualités</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {latestArticles.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
              {latestArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/actualites/${article.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E3E8F0] bg-white shadow-[0_2px_12px_rgba(14,30,56,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-[#204A87]/40 hover:shadow-[0_16px_34px_rgba(14,30,56,0.08)]"
                >
                  <div className="relative aspect-[16/10] bg-[#F6F8FB]">
                    <Image
                      src={article.coverImage?.src || MEDIA_ASSETS.editorialDesk}
                      alt={article.coverImage?.alt || article.title}
                      fill
                      sizes="(max-width: 767px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    {article.category && (
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7F43]">
                        {article.category}
                      </span>
                    )}
                    <h3 className="font-display mt-2 text-lg font-bold text-[#0E1E38] transition-colors group-hover:text-[#204A87]">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#5B677B]">
                      {article.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-[#E3E8F0] bg-[#F6F8FB] p-10 text-center">
              <p className="font-display text-lg font-bold text-[#0E1E38]">
                Les premières publications juridiques seront disponibles prochainement.
              </p>
              <p className="mt-2 text-sm text-[#5B677B]">
                Cette rubrique accueillera nos notes d&apos;analyse et éclairages vérifiés.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="border-y border-[#E3E8F0] bg-[#F6F8FB] py-20 md:py-24">
        <div className="mx-auto max-w-[920px] px-5 md:px-8">
          <Reveal className="relative overflow-hidden rounded-2xl border border-[#E3E8F0] bg-white px-7 py-12 text-center shadow-[0_8px_28px_rgba(14,30,56,0.04)] md:px-14 md:py-14">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C5A467]/75 to-transparent"
              aria-hidden="true"
            />
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A467]/40 bg-[#F6F8FB] text-[#C5A467]">
              <Quote className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="eyebrow mt-5 text-[#9E7F43]">Discrétion & déontologie</p>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#0E1E38] md:text-[2rem]">
              Témoignages clients
            </h2>
            <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-[#5B677B] md:text-base">
              Dans le respect strict de la confidentialité et de la déontologie,
              seuls des témoignages réels et expressément autorisés pourront être
              publiés dans cet espace.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-[#E3E8F0] bg-[#F6F8FB] py-16 md:py-20">
        <div className="mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-[#E3E8F0] bg-white shadow-[0_6px_24px_rgba(14,30,56,0.04)]">
              <div className="grid grid-cols-1 divide-y divide-[#E3E8F0] md:grid-cols-3 md:divide-x md:divide-y-0">
                <div className="flex items-start gap-4 p-7 lg:p-8">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F6F8FB] text-[#204A87]">
                    <MapPin className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7F43]">
                      Localisation
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-[#0E1E38]">
                      {confirmedAddress
                        ? `${confirmedAddress}, ${SITE_IDENTITY.locationLabel}`
                        : SITE_IDENTITY.locationLabel}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5B677B]">
                      {SITE_IDENTITY.barAssociation}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-7 lg:p-8">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F6F8FB] text-[#204A87]">
                    <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7F43]">
                      Contact direct
                    </p>
                    <a
                      href={`mailto:${SITE_IDENTITY.email}`}
                      className="mt-1.5 block break-all text-sm font-semibold text-[#0E1E38] transition-colors hover:text-[#204A87]"
                    >
                      {SITE_IDENTITY.email}
                    </a>
                    {confirmedPhone && (
                      <a
                        href={`tel:${confirmedPhone}`}
                        className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#5B677B] transition-colors hover:text-[#0E1E38]"
                      >
                        <Phone className="h-3 w-3" aria-hidden="true" />
                        {confirmedPhone}
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-4 p-7 lg:p-8">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F6F8FB] text-[#204A87]">
                    <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7F43]">
                      Accueil & échanges
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-[#0E1E38]">
                      Sur accord préalable
                    </p>
                    <p className="mt-0.5 text-xs text-[#5B677B]">
                      {confirmedHours || "Après examen de la demande en ligne."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#162B4D] py-20 text-white md:py-24">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(197,164,103,0.14),transparent_55%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C5A467]/55 to-transparent"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="eyebrow text-[#C5A467]">Confidentialité & rigueur</p>
              <h2 className="font-display mt-3 text-[2rem] leading-tight font-bold text-white md:text-[2.6rem]">
                Besoin d&apos;un accompagnement juridique ?
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
                Exposez brièvement votre situation. Votre demande fait l&apos;objet
                d&apos;un examen préalable avant toute communication des modalités et
                honoraires.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3.5 sm:w-auto sm:flex-row">
              <Link
                href="/consultation"
                className="btn-primary w-full sm:w-auto"
              >
                <span>Demander une consultation</span>
                <ArrowRight className="h-4 w-4 text-[#E3CFA3]" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="btn-ghost-light w-full sm:w-auto"
              >
                Nous contacter
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
