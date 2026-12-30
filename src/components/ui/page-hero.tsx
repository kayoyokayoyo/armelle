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
  const isDark = tone === "navy";

  return (
    <section
      className={cn(
        "relative pt-[112px] pb-12 sm:pt-[124px] sm:pb-14 border-b overflow-hidden",
        isDark
          ? "bg-navy-950 text-white border-white/10"
          : "bg-surface text-foreground border-border-subtle",
        className
      )}
    >
      <div className="relative mx-auto max-w-[1140px] px-5 md:px-8 lg:px-6">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs
            items={breadcrumbs}
            variant={isDark ? "light" : "dark"}
            className="mb-6"
          />
        )}
        <Reveal>
          <div className="max-w-3xl">
            <p
              className={cn(
                "eyebrow mb-2.5",
                isDark ? "text-action-200" : "text-action-500"
              )}
            >
              {eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.14] tracking-[-0.025em]">
              {title}
            </h1>
            {description && (
              <p
                className={cn(
                  "mt-4 max-w-2xl text-base leading-relaxed",
                  isDark ? "text-white/78" : "text-muted"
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
