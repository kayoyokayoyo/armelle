import Image, { type StaticImageData } from "next/image";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/breadcrumbs";
import { Reveal } from "@/components/ui/reveal";
import { MEDIA_ASSETS } from "@/content/site";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  tone?: "ivory" | "navy";
  backgroundImage?: string | StaticImageData;
  className?: string;
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  tone = "navy",
  backgroundImage = MEDIA_ASSETS.heroArchitecture,
  className,
}: PageHeroProps) {
  const isDark = tone === "navy";

  return (
    <section
      className={cn(
        "relative overflow-hidden border-b pt-[112px] pb-14 sm:pt-[128px] sm:pb-16",
        isDark
          ? "border-white/10 bg-[#122126] text-white"
          : "border-border-subtle bg-surface text-foreground",
        className
      )}
    >
      <Image
        src={backgroundImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className={cn(
          "object-cover object-center",
          isDark ? "opacity-30" : "opacity-15"
        )}
        aria-hidden="true"
      />
      <div
        className={cn(
          "pointer-events-none absolute inset-0",
          isDark
            ? "bg-gradient-to-r from-[#122126]/92 via-[#122126]/82 to-[#122126]/65"
            : "bg-gradient-to-r from-surface/95 via-surface/88 to-surface/75"
        )}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1200px] px-5 md:px-8">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs
            items={breadcrumbs}
            variant={isDark ? "light" : "dark"}
            className="mb-5"
          />
        )}
        <Reveal>
          <div className="max-w-3xl">
            <p
              className={cn(
                "eyebrow mb-2.5",
                isDark ? "text-[#A9C7E6]" : "text-action-500"
              )}
            >
              {eyebrow}
            </p>
            <h1 className="font-display text-3xl font-bold leading-[1.14] tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem]">
              {title}
            </h1>
            {description && (
              <p
                className={cn(
                  "mt-4 max-w-2xl text-base leading-relaxed",
                  isDark ? "text-white/80" : "text-muted"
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
