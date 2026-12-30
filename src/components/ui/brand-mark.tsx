import { cn } from "@/lib/utils";

interface BrandMarkProps {
  variant?: "dark" | "light";
  showSubtitle?: boolean;
  className?: string;
}

/**
 * Emblème officiel KMA LÉGAL — épuré, vectoriel, haute lisibilité.
 * Aligné avec le Design System v3.0 « Editorial Clarity ».
 */
export function BrandMark({
  variant = "dark",
  showSubtitle = true,
  className,
}: BrandMarkProps) {
  const isLight = variant === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none min-w-0", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
          isLight ? "bg-white/12 text-white" : "bg-action-500 text-white"
        )}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 3V20M8 20H16M5 8H19"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 8L4.5 13.5C4.5 14.6 5.4 15.5 6.5 15.5C7.6 15.5 8.5 14.6 8.5 13.5L6.5 8Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 8L15.5 13.5C15.5 14.6 16.4 15.5 17.5 15.5C18.6 15.5 19.5 14.6 19.5 13.5L17.5 8Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <span className="flex flex-col leading-none min-w-0">
        <span
          className={cn(
            "font-display text-[1.08rem] sm:text-[1.15rem] font-extrabold tracking-[-0.02em] whitespace-nowrap",
            isLight ? "text-white" : "text-foreground"
          )}
        >
          KMA Légal
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "mt-0.5 text-[0.6rem] font-medium tracking-[0.06em] uppercase whitespace-nowrap",
              isLight ? "text-white/60" : "text-muted-soft"
            )}
          >
            Conseil • Assistance • Défense
          </span>
        )}
      </span>
    </span>
  );
}
