import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Lock, Scale } from "lucide-react";
import { MEDIA_ASSETS, SITE_IDENTITY } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "À propos",
  description: `Présentation de ${SITE_IDENTITY.name}, ses valeurs et son approche professionnelle.`,
  path: "/cabinet",
});

const VALUES = [
  {
    icon: Lock,
    title: "Confidentialité",
    description:
      "Ce que vous nous confiez est traité avec discrétion et dans le respect strict du secret professionnel.",
  },
  {
    icon: HeartHandshake,
    title: "Écoute",
    description:
      "Nous prenons le temps de comprendre votre besoin et les enjeux de votre situation.",
  },
  {
    icon: Scale,
    title: "Rigueur",
    description:
      "Chaque dossier est analysé avec méthode pour vous exposer clairement les options envisageables.",
  },
] as const;

export default function CabinetPage() {
  return (
    <div className="bg-[#F4F7FA] pt-[72px]">
      <section className="relative overflow-hidden bg-[#122126] py-14 text-center text-white md:py-20">
        <Image
          src={MEDIA_ASSETS.architectureDetail}
          alt="KMA Légal — Conseil, assistance et défense"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-25"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[#122126]/75"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1120px] px-5 md:px-8 lg:px-6">
          <div className="gold-rule mx-auto mb-4" aria-hidden="true" />
          <h1 className="font-display text-[2rem] leading-[1.15] font-bold text-white md:text-[2.5rem] lg:text-[3rem]">
            À propos de {SITE_IDENTITY.name}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-white/90">
            Conseil, assistance et défense — {SITE_IDENTITY.barAssociation}.
          </p>
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#2E68A6]/75 to-transparent"
          aria-hidden="true"
        />
      </section>

      <div className="mx-auto max-w-[1040px] px-5 py-12 md:px-8 md:py-16">
        <section className="overflow-hidden rounded-[20px] border border-[#E4EAF1] bg-white shadow-[0_2px_12px_rgba(18,33,38,0.05)] md:grid md:grid-cols-12 md:items-stretch">
          <div className="relative aspect-[4/5] w-full bg-[#F4F7FA] md:col-span-5 md:aspect-auto md:min-h-[400px]">
            <Image
              src={MEDIA_ASSETS.kmaPortrait}
              alt="KMA Légal — Avocat au Barreau du Lualaba"
              fill
              priority
              sizes="(max-width: 767px) 100vw, 42vw"
              className="object-cover object-top"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-7 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E68A6]">
              Notre mission
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#122126] md:text-[1.75rem]">
              {SITE_IDENTITY.name}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#4A5A6B]">
              {SITE_IDENTITY.barAssociation} · {SITE_IDENTITY.locationLabel}
            </p>
            <p className="mt-5 text-base leading-relaxed text-[#4A5A6B]">
              Vous offrir un accompagnement professionnel pour comprendre votre
              situation et défendre vos droits.
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#4A5A6B]">
              Chaque demande fait l&apos;objet d&apos;un examen attentif, en toute
              confidentialité, avant de préciser les modalités d&apos;échange et
              les honoraires.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/consultation" className="btn-primary w-full sm:w-auto">
                <span>Demander une consultation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/expertises" className="btn-secondary w-full sm:w-auto">
                Voir les domaines
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-14">
          <div className="text-center">
            <h2 className="font-display text-[1.5rem] font-bold text-[#122126] md:text-[1.75rem]">
              Nos valeurs
            </h2>
            <div className="section-rule mx-auto mt-2.5" aria-hidden="true" />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <div
                  key={value.title}
                  className="rounded-[20px] border border-[#E4EAF1] bg-white p-6 shadow-[0_2px_12px_rgba(18,33,38,0.05)]"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C7DDF2] bg-[#EDF4FB] text-[#2E68A6]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display mt-4 text-lg font-bold text-[#122126]">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A5A6B]">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-12 text-center">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center text-sm font-semibold text-[#122126] underline underline-offset-4 transition-colors hover:text-[#2E68A6]"
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
