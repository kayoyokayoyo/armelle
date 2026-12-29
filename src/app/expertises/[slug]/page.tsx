import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { CtaBanner } from "@/components/sections/cta-banner";
import { DomainIcon } from "@/components/ui/domain-icon";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { getAllExpertises, getExpertiseBySlug } from "@/content/expertises";
import { buildPageMetadata } from "@/lib/seo";

interface ExpertiseDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllExpertises().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: ExpertiseDetailPageProps) {
  const { slug } = await params;
  const expertise = getExpertiseBySlug(slug);
  if (!expertise) {
    return buildPageMetadata({
      title: "Domaine introuvable",
      description: "La page demandée n'existe pas.",
      path: `/expertises/${slug}`,
    });
  }
  return buildPageMetadata({
    title: expertise.title,
    description: expertise.excerpt,
    path: `/expertises/${expertise.slug}`,
  });
}

export default async function ExpertiseDetailPage({
  params,
}: ExpertiseDetailPageProps) {
  const { slug } = await params;
  const expertise = getExpertiseBySlug(slug);

  if (!expertise) {
    notFound();
  }

  const otherExpertises = getAllExpertises().filter(
    (item) => item.slug !== expertise.slug
  );

  return (
    <>
      <PageHero
        eyebrow={`Domaine ${expertise.code}`}
        title={expertise.title}
        description={expertise.excerpt}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Domaines d'intervention", href: "/expertises" },
          { label: expertise.shortTitle },
        ]}
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Contenu principal */}
            <div className="lg:col-span-8 space-y-12">
              {/* Visuel principal du domaine */}
              <Reveal>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_14px_36px_rgba(15,31,51,0.08)]">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                    <Image
                      src={expertise.image.src}
                      alt={expertise.image.alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 66vw"
                      className="object-cover"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-navy-950/65 via-navy-950/15 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-5 left-5 right-5 flex items-center gap-4 sm:bottom-6 sm:left-6">
                      <DomainIcon
                        slug={expertise.slug}
                        size="lg"
                        className="border-white/40 bg-white/95 text-gold-600 shadow-lg"
                      />
                      <div>
                        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-gold-300">
                          Matière juridique · {expertise.code}
                        </p>
                        <p className="font-display text-xl sm:text-2xl font-bold text-white">
                          {expertise.title}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* Présentation */}
              <Reveal>
                <p className="eyebrow mb-3 text-gold-600">
                  Présentation de la matière
                </p>
                <p className="font-display text-2xl sm:text-3xl font-semibold leading-[1.3] text-navy-950">
                  {expertise.introduction}
                </p>
                <p className="mt-5 text-base leading-relaxed text-slate-600">
                  {expertise.description}
                </p>
              </Reveal>

              {/* Sous-domaines */}
              <Reveal>
                <div className="editorial-rule mb-10" />
                <div className="flex items-center gap-2.5 mb-5">
                  <Scale className="h-5 w-5 text-gold-600" aria-hidden="true" />
                  <h2 className="eyebrow text-gold-600">
                    Sous-domaines concernés
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {expertise.subdomains.map((sub) => (
                    <div
                      key={sub}
                      className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3.5 text-sm font-medium text-navy-950"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-gold-600"
                        aria-hidden="true"
                      />
                      <span>{sub}</span>
                    </div>
                  ))}
                </div>
              </Reveal>

              {/* Problématiques */}
              <Reveal>
                <div className="editorial-rule mb-10" />
                <div className="flex items-center gap-2.5 mb-5">
                  <FileText className="h-5 w-5 text-gold-600" aria-hidden="true" />
                  <h2 className="eyebrow text-gold-600">
                    Principales problématiques juridiques
                  </h2>
                </div>
                <ul className="space-y-3">
                  {expertise.issues.map((issue) => (
                    <li
                      key={issue}
                      className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-white px-5 py-4 text-sm sm:text-base leading-relaxed text-slate-700"
                    >
                      <span
                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold-500"
                        aria-hidden="true"
                      />
                      <span>{issue}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>

              {/* Exemples de situations */}
              <Reveal>
                <h2 className="eyebrow mb-5 text-gold-600">
                  Exemples de situations rencontrées
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {expertise.situations.map((situation) => (
                    <div
                      key={situation}
                      className="rounded-xl border border-slate-200 bg-[#f4f7fa] p-5 text-sm leading-relaxed text-slate-700"
                    >
                      {situation}
                    </div>
                  ))}
                </div>
              </Reveal>

              {/* Accompagnement */}
              <Reveal>
                <div className="editorial-rule mb-10" />
                <h2 className="eyebrow mb-5 text-gold-600">
                  Formes d&apos;accompagnement proposées
                </h2>
                <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {expertise.assistance.map((step, index) => (
                    <li
                      key={step}
                      className="rounded-xl border border-slate-200 bg-[#f8fafc] p-5 text-sm leading-relaxed text-slate-700"
                    >
                      <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-navy-950 text-xs font-bold text-white">
                        0{index + 1}
                      </span>
                      <p>{step}</p>
                    </li>
                  ))}
                </ol>
              </Reveal>

              {/* Modalités */}
              <Reveal>
                <div className="rounded-2xl border border-blue-200/70 bg-[#f4f7fa] p-6 sm:p-7">
                  <div className="flex items-start gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-gold-600 shadow-sm">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-bold text-navy-950">
                        Modalités de consultation
                      </h2>
                      <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
                        Chaque demande de consultation est examinée préalablement
                        par l&apos;avocat. Les consultations peuvent avoir lieu en
                        présentiel, par téléphone ou par WhatsApp selon accord.
                        Les honoraires sont communiqués après examen de la
                        demande.
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* FAQ */}
              {expertise.faqs.length > 0 && (
                <Reveal>
                  <div className="editorial-rule mb-10" />
                  <h2 className="eyebrow mb-6 text-gold-600">
                    Questions fréquentes
                  </h2>
                  <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    {expertise.faqs.map((faq) => (
                      <details key={faq.question} className="group px-6 py-5">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base sm:text-lg font-bold text-navy-950">
                          <span>{faq.question}</span>
                          <span
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f4f7fa] text-lg text-gold-600 transition-transform group-open:rotate-45"
                            aria-hidden="true"
                          >
                            +
                          </span>
                        </summary>
                        <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </Reveal>
              )}

              <div className="pt-2">
                <Link
                  href="/expertises"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-950 transition-colors hover:border-gold-500 hover:text-gold-600"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Retour aux domaines d&apos;intervention</span>
                </Link>
              </div>
            </div>

            {/* Barre latérale */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-2xl border border-slate-200 bg-navy-950 p-7 text-white shadow-[0_16px_36px_rgba(15,31,51,0.12)]">
                <p className="eyebrow text-gold-300">Examen préalable</p>
                <h2 className="mt-2 font-display text-2xl font-bold text-white">
                  Demander une consultation
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Présentez brièvement votre situation en{" "}
                  {expertise.title.toLowerCase()}. L&apos;envoi d&apos;une demande
                  ne vaut pas confirmation automatique.
                </p>
                <Link
                  href={`/consultation?domaine=${encodeURIComponent(expertise.title)}`}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-gold-400"
                >
                  <span>Initier une demande</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <p className="eyebrow mb-4 text-slate-500">Autres domaines</p>
                <ul className="space-y-1.5">
                  {otherExpertises.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/expertises/${item.slug}`}
                        className="group flex items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium text-navy-950 transition-colors hover:bg-[#f4f7fa] hover:text-gold-600"
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <DomainIcon slug={item.slug} size="sm" />
                          <span className="truncate">{item.title}</span>
                        </span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-gold-600"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
