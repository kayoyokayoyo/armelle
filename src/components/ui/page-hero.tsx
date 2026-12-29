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
        "relative pt-[118px] pb-14 sm:pt-[134px] sm:pb-16 border-b",
        isNavy
          ? "bg-navy-950 text-white border-white/10"
          : "bg-[#f4f7fa] text-navy-950 border-slate-200",
        className
      )}
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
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
                isNavy ? "text-gold-300" : "text-gold-600"
              )}
            >
              {eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] tracking-[-0.025em]">
              {title}
            </h1>
            {description && (
              <p
                className={cn(
                  "mt-4 max-w-2xl text-base sm:text-lg leading-relaxed",
                  isNavy ? "text-slate-300" : "text-slate-600"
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
