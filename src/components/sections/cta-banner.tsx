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
  title = "Parlons de votre situation.",
  description = "Chaque demande est examinée préalablement par l'avocat. Les modalités d'échange et les honoraires sont communiqués à l'issue de cet examen.",
  primaryLabel = "Demander une consultation",
  primaryHref = "/consultation",
  secondaryLabel = "Contacter l'avocat",
  secondaryHref = "/contact",
}: CtaBannerProps) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-navy-950 px-8 py-14 text-white shadow-[0_24px_56px_rgba(15,31,51,0.16)] sm:px-12 lg:px-16 lg:py-16">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(43,108,176,0.34),transparent_52%)]"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="eyebrow text-gold-300">{eyebrow}</p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold leading-[1.15] text-white">
                  {title}
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                  {description}
                </p>
              </div>

              <div className="flex flex-col gap-3.5 sm:flex-row lg:shrink-0">
                <Link
                  href={primaryHref}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-gold-500 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-gold-400"
                >
                  {primaryLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={secondaryHref}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/12"
                >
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
