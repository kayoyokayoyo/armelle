import Image from "next/image";
import { CtaBanner } from "@/components/sections/cta-banner";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import {
  APPROACH_STEPS,
  CORE_VALUES,
  INSTITUTIONAL_DETAILS,
  MEDIA_ASSETS,
  PUBLIC_AUDIENCES,
  SITE_IDENTITY,
} from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Le Cabinet",
  description: `Identité, valeurs et approche professionnelle de ${SITE_IDENTITY.leadLawyer}, Avocat au ${SITE_IDENTITY.barAssociation} à ${SITE_IDENTITY.locationLabel}.`,
  path: "/cabinet",
});

export default function CabinetPage() {
  const confirmedAddress = INSTITUTIONAL_DETAILS.address.confirmed
    ? INSTITUTIONAL_DETAILS.address.value
    : null;

  return (
    <>
      <PageHero
        eyebrow={SITE_IDENTITY.barAssociation}
        title={SITE_IDENTITY.displayName}
        description={`Avocat au ${SITE_IDENTITY.barAssociation} — ${SITE_IDENTITY.locationLabel}. ${SITE_IDENTITY.slogan}`}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Le Cabinet" },
        ]}
      />

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-6">
              <p className="eyebrow mb-3 text-gold-600">Présentation générale</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-[1.12] text-navy-950">
                La rigueur au service d&apos;une relation de confiance.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-slate-700">
                {SITE_IDENTITY.leadLawyer} exerce la profession d&apos;avocat au{" "}
                {SITE_IDENTITY.barAssociation}, à {SITE_IDENTITY.locationLabel},
                avec une exigence constante de méthode, d&apos;écoute et de
                discrétion.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                L&apos;accompagnement s&apos;adresse aux{" "}
                {PUBLIC_AUDIENCES.map((item) => item.toLowerCase()).join(", ")}{" "}
                souhaitant bénéficier d&apos;un échange confidentiel et d&apos;une
                analyse claire de leurs questionnements juridiques.
              </p>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-[0_18px_44px_rgba(15,31,51,0.1)]">
                <Image
                  src={MEDIA_ASSETS.cabinetInterior}
                  alt="Salon de consultation sobre et lumineux"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-[#f4f7fa] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow mb-3 text-gold-600">Vision & philosophie</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-[1.12] text-navy-950">
                Une pratique sobre, lisible et engagée.
              </h2>
            </Reveal>
            <Reveal delay={0.06} className="lg:col-span-7 lg:col-start-6">
              <blockquote className="rounded-r-2xl border-l-4 border-gold-500 bg-white p-6 sm:p-8 shadow-sm font-display text-xl sm:text-2xl font-semibold leading-[1.4] text-navy-950">
                « Comprendre avec justesse, analyser avec méthode et accompagner
                avec discrétion. »
              </blockquote>
              <p className="mt-6 text-base leading-relaxed text-slate-700">
                Nous privilégions la clarté de l&apos;analyse à la complexité
                artificielle. Un accompagnement utile permet à chaque client de
                mesurer les enjeux de sa situation, d&apos;envisager les options
                possibles et d&apos;avancer en toute connaissance de cause.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Le cabinet refuse toute promesse systématique de résultat : la
                valeur de son intervention réside dans la qualité de sa
                préparation, la précision de son raisonnement et la loyauté de
                son suivi.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <Reveal>
            <p className="eyebrow mb-3 text-gold-600">Valeurs fondamentales</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-950">
              Les principes qui guident chaque dossier.
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {CORE_VALUES.map((value, idx) => (
              <Reveal key={value.number} delay={idx * 0.04} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-[#f8fafc] p-7">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-gold-600">
                    {value.number}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-navy-950">
                    {value.title}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600">
                    {value.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-navy-950 py-16 sm:py-24 text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <Reveal className="max-w-2xl">
            <p className="eyebrow mb-3 text-gold-300">Approche professionnelle</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Comment le cabinet vous accompagne
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {APPROACH_STEPS.map((step, idx) => (
              <Reveal key={step.number} delay={idx * 0.05} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-6">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-xs font-bold text-white">
                    {step.number}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {step.detail}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow mb-3 text-gold-600">Organisation</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-950">
                Direction du cabinet
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Le cabinet est dirigé par{" "}
                <strong className="font-semibold text-navy-950">
                  {SITE_IDENTITY.leadLawyer}
                </strong>
                , inscrit au {SITE_IDENTITY.barAssociation}.
              </p>
            </Reveal>

            <Reveal delay={0.06} className="lg:col-span-6 lg:col-start-7">
              <dl className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-[#f8fafc] text-sm">
                <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:justify-between">
                  <dt className="text-slate-500">Dénomination</dt>
                  <dd className="font-semibold text-navy-950">
                    {SITE_IDENTITY.displayName}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:justify-between">
                  <dt className="text-slate-500">Nature</dt>
                  <dd className="font-semibold text-navy-950">
                    {SITE_IDENTITY.nature}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:justify-between">
                  <dt className="text-slate-500">Responsable</dt>
                  <dd className="font-semibold text-navy-950">
                    {SITE_IDENTITY.leadLawyer}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:justify-between">
                  <dt className="text-slate-500">Barreau</dt>
                  <dd className="font-semibold text-navy-950">
                    {SITE_IDENTITY.barAssociation}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:justify-between">
                  <dt className="text-slate-500">Localisation</dt>
                  <dd className="font-semibold text-navy-950">
                    {SITE_IDENTITY.locationLabel}
                  </dd>
                </div>
                {confirmedAddress && (
                  <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:justify-between">
                    <dt className="text-slate-500">Adresse physique</dt>
                    <dd className="font-semibold text-navy-950">
                      {confirmedAddress}
                    </dd>
                  </div>
                )}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
