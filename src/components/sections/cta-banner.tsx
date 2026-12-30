import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

interface CtaBannerProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export function CtaBanner({
  eyebrow = "Premier échange",
  title = "Besoin d'un accompagnement juridique ?",
  description = "Exposez brièvement votre situation. Votre demande fait l'objet d'un examen préalable avant toute communication des modalités et honoraires.",
  primaryLabel = "Demander une consultation",
  primaryHref = "/consultation",
  secondaryLabel = "Nous contacter",
  secondaryHref = "/contact",
}: CtaBannerProps) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0E1E38] px-8 py-14 text-white shadow-[0_24px_56px_rgba(16,27,50,0.16)] sm:px-12 lg:px-16 lg:py-16">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(198,166,107,0.14),transparent_52%)]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C5A467]/60 to-transparent"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="eyebrow text-[#C5A467]">{eyebrow}</p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold leading-[1.15] text-white">
                  {title}
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
                  {description}
                </p>
              </div>

              <div className="flex flex-col gap-3.5 sm:flex-row lg:shrink-0">
                <Link href={primaryHref} className="btn-primary px-6">
                  <span>{primaryLabel}</span>
                  <ArrowRight className="h-4 w-4 text-[#E3CFA3]" aria-hidden="true" />
                </Link>
                <Link href={secondaryHref} className="btn-ghost-light px-6">
                  {secondaryLabel}
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
