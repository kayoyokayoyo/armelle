import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/breadcrumbs";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  tone?: "ivory" | "navy";
  className?: string;
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  tone = "ivory",
  className,
}: PageHeroProps) {
  const isNavy = tone === "navy";

  return (
    <section
      className={cn(
        "relative pt-[118px] pb-14 sm:pt-[134px] sm:pb-16 border-b overflow-hidden",
        isNavy
          ? "bg-[#0E1E38] text-white border-white/10"
          : "bg-[#F6F8FB] text-[#0E1E38] border-[#E3E8F0]",
        className
      )}
    >
      {isNavy && (
        <div
          className="pointer-events-none absolute inset-0 bg-legal-grid opacity-45"
          aria-hidden="true"
        />
      )}
      <div className="relative mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs
            items={breadcrumbs}
            variant={isNavy ? "light" : "dark"}
            className="mb-7"
          />
        )}
        <Reveal>
          <div className="max-w-3xl">
            <p
              className={cn(
                "eyebrow mb-3",
                isNavy ? "text-[#C5A467]" : "text-[#9E7F43]"
              )}
            >
              {eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] tracking-[-0.02em]">
              {title}
            </h1>
            <div className="gold-rule mt-4" aria-hidden="true" />
            {description && (
              <p
                className={cn(
                  "mt-5 max-w-2xl text-base sm:text-lg leading-relaxed",
                  isNavy ? "text-white/80" : "text-[#5B677B]"
                )}
              >
                {description}
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
