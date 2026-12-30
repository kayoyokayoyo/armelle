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
      <div className="mx-auto max-w-[1140px] px-5 md:px-8 lg:px-6">
        <Reveal>
          <div className="rounded-2xl bg-surface-tint px-6 py-12 text-center sm:px-12 lg:py-14">
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="mx-auto mt-2.5 max-w-2xl font-display text-2xl sm:text-3xl font-bold leading-[1.2] text-foreground">
              {title}
            </h2>
            <p className="mx-auto mt-3.5 max-w-xl text-sm sm:text-[0.96875rem] leading-relaxed text-muted">
              {description}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href={primaryHref} className="btn-primary w-full sm:w-auto">
                <span>{primaryLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href={secondaryHref} className="btn-secondary w-full sm:w-auto">
                {secondaryLabel}
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
