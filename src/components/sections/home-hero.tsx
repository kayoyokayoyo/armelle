import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import { MEDIA_ASSETS, SITE_IDENTITY } from "@/content/site";

export function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#f0f5fa] via-[#f8fafc] to-white pt-[108px] pb-16 sm:pt-[128px] sm:pb-24 border-b border-slate-200/70">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(43,108,176,0.09),transparent_55%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/90 bg-white px-4 py-1.5 text-xs font-semibold text-gold-600 shadow-[0_2px_8px_rgba(15,31,51,0.04)]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {SITE_IDENTITY.barAssociation} · {SITE_IDENTITY.locationLabel}
              </span>
            </div>

            <h1 className="mt-6 font-display text-[clamp(2.25rem,4.6vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-navy-950">
              {SITE_IDENTITY.slogan}
            </h1>

            <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-slate-600">
              {SITE_IDENTITY.leadLawyer}, avocat inscrit au{" "}
              {SITE_IDENTITY.barAssociation}. Un accompagnement juridique fondé
              sur l&apos;écoute, la rigueur et la défense confidentielle de vos
              droits.
            </p>

            <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                href="/consultation"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(43,108,176,0.24)] transition-all hover:bg-gold-600 hover:shadow-[0_12px_28px_rgba(29,92,160,0.28)]"
              >
                <span>Demander une consultation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/expertises"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-navy-950 transition-colors hover:border-navy-950 hover:bg-slate-50"
              >
                <span>Découvrir les domaines</span>
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-7 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-gold-600">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>6 domaines juridiques</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-gold-600">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>Confidentialité stricte</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-gold-600">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>Examen préalable</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,31,51,0.12)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <Image
                  src={MEDIA_ASSETS.heroArchitecture}
                  alt="Architecture institutionnelle — Me KABILA MUTEKE ARMEL"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-navy-950/35 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
