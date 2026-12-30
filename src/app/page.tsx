import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronDown,
  FileText,
  Gavel,
  HeartHandshake,
  Lock,
  Mountain,
  Quote,
  Scale,
  ShieldCheck,
  Users,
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

const KEY_PILLARS = [
  {
    icon: Lock,
    title: "Confidentialité absolue",
    description:
      "Chaque échange et chaque pièce confiée sont protégés par le secret professionnel et traités avec la plus stricte discrétion.",
  },
  {
    icon: Scale,
    title: "Rigueur & écoute",
    description:
      "Une analyse méthodique de votre situation afin d'exposer clairement vos droits, les enjeux et les options envisageables.",
  },
] as const;

const EDITORIAL_ROWS = [
  {
    eyebrow: "01 · Examen préalable",
    title: "Une étude attentive avant tout engagement",
    description:
      "Soumettez une synthèse de votre situation en toute simplicité. Chaque demande fait l'objet d'un examen confidentiel afin de cerner la nature juridique du besoin et les suites envisageables.",
    ctaLabel: "Déposer une demande",
    ctaHref: "/consultation",
    image: MEDIA_ASSETS.editorialDesk,
    imageAlt: "Bureau d'analyse juridique — KMA Légal",
    imageFirst: false,
  },
  {
    eyebrow: "02 · Cadre transparent",
    title: "Des modalités et honoraires précisés clairement",
    description:
      "Aucun engagement automatique : à l'issue de l'examen préalable, les modalités d'échange et les honoraires applicables vous sont communiqués de manière claire et structurée.",
    ctaLabel: "Découvrir notre approche",
    ctaHref: "/cabinet",
    image: MEDIA_ASSETS.cabinetInterior,
    imageAlt: "Cadre de consultation institutionnel — KMA Légal",
    imageFirst: true,
  },
  {
    eyebrow: "03 · Suivi dédié",
    title: "Un accompagnement suivi et accessible",
    description:
      "Une fois la mission convenue, suivez l'avancement de votre demande et accédez à un espace client confidentiel dédié aux échanges et aux documents du dossier.",
    ctaLabel: "Suivre une demande",
    ctaHref: "/suivi",
    image: MEDIA_ASSETS.architectureDetail,
    imageAlt: "Architecture contemporaine — Barreau du Lualaba",
    imageFirst: false,
  },
] as const;

const DOMAIN_ICONS: Record<string, typeof Scale> = {
  "droit-penal": Gavel,
  "droit-civil": FileText,
  "droit-du-travail": Briefcase,
  "droit-minier": Mountain,
  "droit-des-affaires": Building2,
  "droit-de-la-famille": Users,
};

export default async function HomePage() {
  const expertises = getAllExpertises();
  const latestArticles = await getLatestArticles(3);

  const confirmedPhone = INSTITUTIONAL_DETAILS.phone.confirmed
    ? INSTITUTIONAL_DETAILS.phone.value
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
    <div className="bg-white pt-[72px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. HERO PHOTOGRAPHIQUE — Alignement gauche, scrim sobre, flèche basse */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <Image
          src={MEDIA_ASSETS.heroArchitecture}
          alt="Architecture institutionnelle — KMA Légal"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#122126]/90 via-[#122126]/70 to-[#122126]/28"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex min-h-[470px] max-w-[1140px] flex-col justify-center px-5 py-20 md:min-h-[530px] md:px-8 lg:px-6">
          <div className="max-w-xl">
            <h1 className="font-display text-[2.2rem] font-extrabold leading-[1.12] tracking-[-0.028em] text-white sm:text-[2.75rem] lg:text-[3.15rem]">
              La défense de vos droits, notre engagement
            </h1>
            <p className="mt-4 max-w-md text-[0.96875rem] leading-relaxed text-white/86 sm:text-base">
              {SITE_IDENTITY.heroIntro} {SITE_IDENTITY.barAssociation}, {SITE_IDENTITY.city}.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/consultation" className="btn-primary">
                Demander une consultation
              </Link>
              <a href="#domaines" className="btn-ghost-light">
                Nos domaines
              </a>
            </div>
          </div>
        </div>

        <a
          href="#engagements"
          aria-label="Découvrir la suite"
          className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center justify-center rounded-full border border-white/50 bg-black/15 p-2 text-white/90 transition-colors hover:bg-white/15 sm:inline-flex"
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </a>
      </section>

      {/* 2. BANDE BLANCHE — 2 PILIERS CENTRÉS */}
      <section id="engagements" className="scroll-mt-20 bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[1140px] px-5 md:px-8 lg:px-6">
          <Reveal className="mx-auto max-w-xl text-center" y={12}>
            <h2 className="font-display text-[1.75rem] font-bold text-foreground sm:text-[2.05rem]">
              Des fondations claires pour chaque dossier
            </h2>
          </Reveal>

          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-1 gap-12 sm:grid-cols-2 sm:gap-14">
            {KEY_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.title} delay={idx * 0.06} y={14} className="text-center">
                  <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-action-100 text-action-500">
                    <Icon className="h-7 w-7 stroke-[1.7]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mx-auto mt-2.5 max-w-xs text-sm leading-relaxed text-muted">
                    {pillar.description}
                  </p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. BANDE BLANCHE — ZIG-ZAG ÉDITORIAL (3 LIGNES ALTERNÉES) */}
      <section className="border-t border-border-subtle/70 bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[1140px] px-5 md:px-8 lg:px-6">
          <Reveal className="mx-auto max-w-xl text-center" y={12}>
            <h2 className="font-display text-[1.75rem] font-bold text-foreground sm:text-[2.05rem]">
              Une démarche claire à chaque étape
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[0.96875rem]">
              {SITE_IDENTITY.name} accompagne particuliers, professionnels et entreprises avec méthode et transparence.
            </p>
          </Reveal>

          <div className="mt-16 space-y-20 md:space-y-24">
            {EDITORIAL_ROWS.map((row) => (
              <Reveal key={row.eyebrow} y={16}>
                <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12 lg:gap-16">
                  <div
                    className={`md:col-span-6 ${
                      row.imageFirst ? "md:order-2" : "md:order-1"
                    }`}
                  >
                    <p className="eyebrow">{row.eyebrow}</p>
                    <h3 className="mt-2.5 font-display text-2xl font-bold leading-[1.22] text-foreground sm:text-[1.75rem]">
                      {row.title}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-muted sm:text-[0.96875rem]">
                      {row.description}
                    </p>
                    <div className="mt-6">
                      <Link href={row.ctaHref} className="btn-primary">
                        {row.ctaLabel}
                      </Link>
                    </div>
                  </div>

                  <div
                    className={`md:col-span-6 ${
                      row.imageFirst ? "md:order-1" : "md:order-2"
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border-subtle bg-surface shadow-[0_8px_28px_rgba(18,33,38,0.06)]">
                      <Image
                        src={row.image}
                        alt={row.imageAlt}
                        fill
                        sizes="(max-width: 767px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. BANDE BLANCHE — VITRINE INSTITUTIONNELLE CENTRÉE */}
      <section className="bg-white pb-20 pt-4 md:pb-24">
        <div className="mx-auto max-w-[960px] px-5 text-center md:px-8">
          <Reveal y={14}>
            <h2 className="font-display text-[1.75rem] font-bold text-foreground sm:text-[2.05rem]">
              {SITE_IDENTITY.name} à {SITE_IDENTITY.city}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-[0.96875rem]">
              {SITE_IDENTITY.tagline} · {SITE_IDENTITY.barAssociation} — {SITE_IDENTITY.locationLabel}.
            </p>
            <div className="relative mx-auto mt-9 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[0_14px_40px_rgba(18,33,38,0.08)]">
              <Image
                src={MEDIA_ASSETS.cabinetInterior}
                alt="Espace de réception — KMA Légal à Kolwezi"
                fill
                sizes="(max-width: 1023px) 100vw, 960px"
                className="object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#122126]/65 via-transparent to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-start justify-between gap-3 p-6 text-left text-white sm:flex-row sm:items-end sm:p-8">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-white/85">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {SITE_IDENTITY.barAssociation}
                  </p>
                  <p className="mt-1 font-display text-lg font-bold sm:text-xl">
                    Un cadre sobre, rigoureux et confidentiel
                  </p>
                </div>
                <Link href="/cabinet" className="btn-ghost-light">
                  En savoir plus
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. BANDE GRIS GLACÉ DOUX — GRILLE DE CARTES BLANCHES (DOMAINES) */}
      <section id="domaines" className="scroll-mt-20 bg-surface py-20 md:py-24">
        <div className="mx-auto max-w-[1140px] px-5 md:px-8 lg:px-6">
          <Reveal className="mx-auto max-w-xl text-center" y={12}>
            <h2 className="font-display text-[1.75rem] font-bold text-foreground sm:text-[2.05rem]">
              Nos domaines d&apos;intervention
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[0.96875rem]">
              Une pratique structurée pour répondre aux enjeux juridiques des particuliers et des entreprises.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {expertises.map((item, idx) => {
              const Icon = DOMAIN_ICONS[item.slug] || Scale;
              return (
                <Reveal key={item.slug} delay={idx * 0.04} y={14} className="h-full">
                  <Link
                    href={`/expertises/${item.slug}`}
                    className="group flex h-full flex-col items-center rounded-xl border border-border-subtle bg-white p-7 text-center shadow-[0_2px_12px_rgba(18,33,38,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-action-200 hover:shadow-[0_14px_32px_rgba(18,33,38,0.07)]"
                  >
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-action-100 text-action-500 transition-colors group-hover:bg-action-500 group-hover:text-white">
                      <Icon className="h-5 w-5 stroke-[1.8]" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-[1.0625rem] font-bold text-foreground transition-colors group-hover:text-action-500">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 mb-5 line-clamp-3 text-sm leading-relaxed text-muted">
                      {item.excerpt}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-action-500 transition-all group-hover:gap-2.5">
                      <span>En savoir plus</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. BANDE BLANCHE — CITATION / DÉONTOLOGIE (sans témoignages fictifs) */}
      <section className="bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[920px] px-5 md:px-8">
          <Reveal className="rounded-2xl border border-border-subtle bg-white p-8 shadow-[0_6px_28px_rgba(18,33,38,0.04)] sm:p-12">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-action-500">
                <Quote className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="eyebrow">Déontologie & discrétion</p>
                <p className="mt-3 text-base leading-relaxed text-foreground sm:text-[1.0625rem]">
                  « Dans le respect strict de la confidentialité et de la déontologie,
                  chaque dossier demeure couvert par le secret professionnel. Seuls
                  des témoignages réels et expressément autorisés peuvent être publiés
                  dans cet espace. »
                </p>
                <div className="mt-5 flex items-center gap-3 text-sm text-muted">
                  <HeartHandshake className="h-4 w-4 text-action-500" aria-hidden="true" />
                  <span className="font-semibold text-foreground">{SITE_IDENTITY.name}</span>
                  <span>·</span>
                  <span>{SITE_IDENTITY.barAssociation}</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. BANDE BLANCHE — ACTUALITÉS JURIDIQUES (3 COLONNES) */}
      <section className="border-t border-border-subtle/70 bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[1140px] px-5 md:px-8 lg:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-[1.75rem] font-bold text-foreground sm:text-[2.05rem]">
                Actualités juridiques
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Notes d&apos;analyse et éclairages rédigés avec rigueur.
              </p>
            </div>
            <Link href="/actualites" className="link-arrow">
              <span>Voir toutes les actualités</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {latestArticles.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-3">
              {latestArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/actualites/${article.slug}`}
                  className="group flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border-subtle bg-surface">
                    <Image
                      src={article.coverImage?.src || MEDIA_ASSETS.editorialDesk}
                      alt={article.coverImage?.alt || article.title}
                      fill
                      sizes="(max-width: 767px) 100vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold leading-snug text-foreground transition-colors group-hover:text-action-500">
                    {article.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                    {article.excerpt}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-action-500">
                    <span>Lire l&apos;article</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-border-subtle bg-surface p-10 text-center">
              <p className="font-display text-lg font-bold text-foreground">
                Les premières publications juridiques seront disponibles prochainement.
              </p>
              <p className="mt-2 text-sm text-muted">
                Cette rubrique accueillera nos notes d&apos;analyse et éclairages vérifiés.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 8. BANDEAU DOUX CENTRÉ — SUIVI DE DEMANDE */}
      <section className="bg-white pb-20 pt-4 md:pb-24">
        <div className="mx-auto max-w-[1140px] px-5 md:px-8 lg:px-6">
          <Reveal y={14}>
            <HomeTrackingBox />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
