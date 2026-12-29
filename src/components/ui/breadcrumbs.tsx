import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  variant?: "dark" | "light";
  className?: string;
}

export function Breadcrumbs({
  items,
  variant = "dark",
  className,
}: BreadcrumbsProps) {
  const isLight = variant === "light";

  return (
    <nav aria-label="Fil d'Ariane" className={cn("text-xs", className)}>
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="inline-flex items-center gap-2">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={cn(
                    "transition-colors",
                    isLight
                      ? "text-ivory-200/75 hover:text-ivory-50"
                      : "text-stone-500 hover:text-navy-950"
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={cn(
                    isLight ? "text-ivory-50 font-medium" : "text-navy-900 font-medium"
                  )}
                >
                  {item.label}
                </span>
              )}
              {!isLast && (
                <ChevronRight
                  className={cn(
                    "h-3 w-3 shrink-0",
                    isLight ? "text-ivory-200/40" : "text-stone-400"
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
