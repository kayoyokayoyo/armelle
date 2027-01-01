import {
  Briefcase,
  Building2,
  Gavel,
  Pickaxe,
  Scale,
  Stethoscope,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DOMAIN_ICON_MAP = {
  "droit-penal": Gavel,
  "droit-civil": Scale,
  "droit-du-travail": Briefcase,
  "droit-minier": Pickaxe,
  "droit-des-affaires": Building2,
  "droit-de-la-famille": Users,
  "droit-medical": Stethoscope,
} as const;

export type DomainSlug = keyof typeof DOMAIN_ICON_MAP;

interface DomainIconProps {
  slug: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function DomainIcon({
  slug,
  size = "md",
  className,
}: DomainIconProps) {
  const Icon =
    DOMAIN_ICON_MAP[slug as DomainSlug] ?? Scale;

  const sizeClasses =
    size === "lg"
      ? "h-16 w-16 rounded-2xl"
      : size === "sm"
        ? "h-9 w-9 rounded-lg"
        : "h-12 w-12 rounded-xl";

  const iconClasses =
    size === "lg"
      ? "h-8 w-8"
      : size === "sm"
        ? "h-4 w-4"
        : "h-6 w-6";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center border border-blue-200/80 bg-blue-50/90 text-gold-600 transition-colors duration-200",
        sizeClasses,
        className
      )}
    >
      <Icon className={iconClasses} strokeWidth={1.75} />
    </span>
  );
}
