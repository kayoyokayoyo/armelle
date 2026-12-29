import Link from "next/link";
import { Lock } from "lucide-react";
import { ConsultationStatusLookup } from "@/components/forms/consultation-status-lookup";
import { PageHero } from "@/components/ui/page-hero";
import { SITE_IDENTITY } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Suivi d'une demande",
  description: `Consultez l'état d'avancement de votre demande de consultation auprès de ${SITE_IDENTITY.leadLawyer}.`,
  path: "/suivi",
});

interface SuiviPageProps {
  searchParams: Promise<{ ref?: string }>;
}

export default async function SuiviPage({ searchParams }: SuiviPageProps) {
  const { ref } = await searchParams;

  return (
    <>
      <PageHero
        eyebrow="Suivi"
        title="Suivre ma demande"
        description="Saisissez votre numéro de référence pour consulter l'état d'avancement de votre demande."
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Suivre ma demande" },
        ]}
      />

      <section className="bg-ivory-50 py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-5 sm:px-8">
          <ConsultationStatusLookup initialRef={ref ?? ""} />

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-stone-200 pt-6 text-center sm:flex-row sm:text-left">
            <p className="inline-flex items-center gap-2 text-xs text-stone-500">
              <Lock className="h-3.5 w-3.5 shrink-0 text-gold-600" aria-hidden="true" />
              <span>Aucune donnée personnelle n&apos;est affichée publiquement.</span>
            </p>
            <Link
              href="/consultation"
              className="text-xs font-semibold text-gold-600 transition-colors hover:text-navy-950"
            >
              Nouvelle demande de consultation →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
