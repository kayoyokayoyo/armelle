import { cn } from "@/lib/utils";

interface BrandMarkProps {
  variant?: "dark" | "light";
  showSubtitle?: boolean;
  className?: string;
}

/**
 * Emblème officiel KMA LÉGAL — transparent, épuré et vectoriel.
 * Sans fond carré lourd : balance juridique géométrique fine + typographie éditoriale.
 */
export function BrandMark({
  variant = "dark",
  showSubtitle = true,
  className,
}: BrandMarkProps) {
  const isLight = variant === "light";

  return (
    <span className={cn("inline-flex items-center gap-3 select-none min-w-0", className)}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-9 w-9 shrink-0"
      >
        <path
          d="M18 5V29"
          stroke={isLight ? "#C5A467" : "#0E1E38"}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M12.5 29H23.5"
          stroke={isLight ? "#C5A467" : "#0E1E38"}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M7.5 11.5H28.5"
          stroke={isLight ? "#E3CFA3" : "#0E1E38"}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M9.5 11.5L6.5 19.5C6.5 21.1569 7.84315 22.5 9.5 22.5C11.1569 22.5 12.5 21.1569 12.5 19.5L9.5 11.5Z"
          stroke={isLight ? "#C5A467" : "#C5A467"}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M26.5 11.5L23.5 19.5C23.5 21.1569 24.8431 22.5 26.5 22.5C28.1569 22.5 29.5 21.1569 29.5 19.5L26.5 11.5Z"
          stroke={isLight ? "#C5A467" : "#C5A467"}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle
          cx="18"
          cy="5"
          r="1.75"
          fill={isLight ? "#C5A467" : "#C5A467"}
        />
      </svg>

      <span className="flex flex-col leading-none min-w-0">
        <span
          className={cn(
            "font-display text-[1.18rem] sm:text-[1.28rem] font-bold tracking-[0.06em] uppercase whitespace-nowrap",
            isLight ? "text-white" : "text-[#0E1E38]"
          )}
        >
          KMA Légal
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "mt-1 text-[0.6rem] sm:text-[0.64rem] font-medium tracking-[0.14em] uppercase whitespace-nowrap",
              isLight ? "text-white/65" : "text-[#5B677B]"
            )}
          >
            Conseil • Assistance • Défense
          </span>
        )}
      </span>
    </span>
  );
}
