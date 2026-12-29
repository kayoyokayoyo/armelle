import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { SITE_IDENTITY } from "@/content/site";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f4f7fa] lg:grid lg:grid-cols-12">
      {/* Panneau institutionnel gauche (bureau) */}
      <aside className="relative hidden overflow-hidden bg-navy-950 p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(43,108,176,0.34),transparent_55%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent"
          aria-hidden="true"
        />

        <div className="relative">
          <Link href="/" className="inline-block">
            <BrandMark variant="light" />
          </Link>
        </div>

        <div className="relative my-auto max-w-md py-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-gold-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{SITE_IDENTITY.barAssociation}</span>
          </span>
          <h2 className="mt-6 font-display text-3xl xl:text-4xl font-bold leading-[1.15] text-white">
            Votre espace juridique sécurisé et confidentiel.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            {SITE_IDENTITY.slogan} Suivez vos dossiers, consultez vos documents
            partagés et échangez directement avec {SITE_IDENTITY.leadLawyer}.
          </p>

          <div className="mt-8 space-y-3 border-t border-white/10 pt-6 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-gold-300">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>Accès chiffré réservé aux comptes autorisés</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-gold-300">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>Confidentialité garantie par le secret professionnel</span>
            </div>
          </div>
        </div>

        <div className="relative flex items-center justify-between text-xs text-slate-400">
          <span>{SITE_IDENTITY.locationLabel}</span>
          <a
            href={`mailto:${SITE_IDENTITY.email}`}
            className="text-slate-300 transition-colors hover:text-white"
          >
            {SITE_IDENTITY.email}
          </a>
        </div>
      </aside>

      {/* Colonne formulaire */}
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="mb-7 lg:hidden">
          <Link href="/" className="inline-block">
            <BrandMark variant="dark" />
          </Link>
        </div>

        <div className="w-full max-w-[440px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_20px_50px_rgba(15,31,51,0.08)] sm:p-9">
            <div className="mb-7">
              <p className="eyebrow text-gold-600">{eyebrow}</p>
              <h1 className="mt-2 font-display text-2xl sm:text-[1.75rem] font-bold tracking-tight text-navy-950">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </div>

            {children}

            {footer && (
              <div className="mt-6 border-t border-slate-100 pt-5">{footer}</div>
            )}
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-navy-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retour au site public</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
