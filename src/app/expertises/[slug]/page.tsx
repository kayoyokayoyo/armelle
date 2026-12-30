import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Lock } from "lucide-react";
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

const DOMAIN_STEPS = [
  {
    number: "01",
    title: "Présentation de votre situation",
    text: "Vous transmettez une synthèse claire de votre besoin via le formulaire de demande.",
  },
  {
    number: "02",
    title: "Examen préalable",
    text: "Votre demande est analysée de manière confidentielle afin d'apprécier les suites envisageables.",
  },
  {
    number: "03",
    title: "Modalités et honoraires",
    text: "Les conditions d'échange et d'intervention vous sont communiquées avant tout engagement.",
  },
] as const;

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
    <div className="bg-[#F6F8FB] pt-[76px]">
      <section className="relative overflow-hidden bg-[#0E1E38] py-16 text-white md:py-24">
        <Image
          src={expertise.image.src}
          alt={expertise.image.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.28]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E1E38] via-[#0E1E38]/72 to-[#0E1E38]/55"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <Link
            href="/expertises"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#E3CFA3] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tous les domaines</span>
          </Link>

          <h1 className="font-display mt-5 max-w-3xl text-[2.2rem] leading-[1.12] font-bold text-white md:text-[3rem]">
            {expertise.title}
          </h1>
          <div className="gold-rule mt-4" aria-hidden="true" />
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">
            {expertise.excerpt}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-5 py-12 md:px-8 md:py-16 lg:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-8 lg:col-span-8">
            <div className="rounded-2xl border border-[#E3E8F0] bg-white p-6 shadow-[0_6px_24px_rgba(14,30,56,0.04)] sm:p-8 lg:p-10">
              <p className="eyebrow text-[#9E7F43]">Périmètre d&apos;intervention</p>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#0E1E38] sm:text-[1.85rem]">
                Nous vous accompagnons pour
              </h2>

              <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {expertise.subdomains.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-xl border border-[#E3E8F0] bg-[#F6F8FB]/70 px-4 py-3.5 text-sm font-medium text-[#0E1E38]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[#C5A467] border border-[#E3E8F0]"
                    >
                      <Check className="h-3 w-3 stroke-[2.5]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#E3E8F0] bg-white p-6 shadow-[0_6px_24px_rgba(14,30,56,0.04)] sm:p-8 lg:p-10">
              <p className="eyebrow text-[#9E7F43]">Méthodologie</p>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#0E1E38] sm:text-[1.85rem]">
                Comment nous procédons
              </h2>

              <div className="mt-6 divide-y divide-[#E3E8F0]">
                {DOMAIN_STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="flex items-start gap-4 py-5 first:pt-0 last:pb-0"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C5A467]/50 bg-[#0E1E38] font-display text-sm font-bold text-[#E3CFA3]">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0E1E38]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#5B677B]">
                        {step.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl bg-[#0E1E38] p-7 text-white shadow-[0_12px_32px_rgba(14,30,56,0.14)] lg:sticky lg:top-[100px]">
              <p className="eyebrow text-[#C5A467]">Consultation</p>
              <h3 className="font-display mt-2 text-2xl font-bold leading-snug text-white">
                Une question en {expertise.title.toLowerCase()} ?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/78">
                Exposez brièvement votre situation en toute confidentialité pour
                bénéficier d&apos;un examen préalable.
              </p>

              <Link
                href={`/consultation?domaine=${encodeURIComponent(expertise.title)}`}
                className="btn-primary mt-6 w-full"
              >
                <span>Demander une consultation</span>
                <ArrowRight className="h-4 w-4 text-[#E3CFA3]" aria-hidden="true" />
              </Link>

              <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-white/65">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#C5A467]" aria-hidden="true" />
                <span>Secret professionnel garanti</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E3E8F0] bg-white p-6 shadow-[0_4px_16px_rgba(14,30,56,0.03)]">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7F43]">
                Autres domaines
              </h3>
              <ul className="mt-4 divide-y divide-[#E3E8F0]/70">
                {otherExpertises.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/expertises/${item.slug}`}
                      className="flex min-h-[44px] items-center justify-between text-sm font-medium text-[#0E1E38] transition-colors hover:text-[#204A87]"
                    >
                      <span>{item.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#C5A467]" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
