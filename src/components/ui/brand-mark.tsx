import { cn } from "@/lib/utils";

interface BrandMarkProps {
  variant?: "dark" | "light";
  showSubtitle?: boolean;
  className?: string;
}

/**
 * Emblème officiel de Me KABILA MUTEKE ARMEL — Avocat au Barreau du Lualaba.
 * Écusson sobre encadrant une balance de justice stylisée et un socle géométrique.
 */
export function BrandMark({
  variant = "dark",
  showSubtitle = true,
  className,
}: BrandMarkProps) {
  const isLight = variant === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5 sm:gap-3 select-none min-w-0", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl transition-colors",
          isLight
            ? "bg-white/10 border border-white/20 text-white"
            : "bg-navy-950 border border-navy-900 text-white shadow-sm"
        )}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
        >
          <path
            d="M16 2.5L27 6.5V15.5C27 22.1 22.3 27.1 16 29.5C9.7 27.1 5 22.1 5 15.5V6.5L16 2.5Z"
            stroke={isLight ? "rgba(255,255,255,0.45)" : "rgba(144,184,229,0.55)"}
            strokeWidth="1.2"
          />
          <line
            x1="16"
            y1="8"
            x2="16"
            y2="22"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="9.5"
            y1="11.2"
            x2="22.5"
            y2="11.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="16" cy="7.5" r="1.3" fill="currentColor" />
          <path
            d="M9.5 11.2L7.6 16.2H11.4L9.5 11.2Z"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M7.3 16.2C7.3 17.5 8.3 18.4 9.5 18.4C10.7 18.4 11.7 17.5 11.7 16.2"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M22.5 11.2L20.6 16.2H24.4L22.5 11.2Z"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M20.3 16.2C20.3 17.5 21.3 18.4 22.5 18.4C23.7 18.4 24.7 17.5 24.7 16.2"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <line
            x1="12"
            y1="22.4"
            x2="20"
            y2="22.4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-tight min-w-0">
        <span
          className={cn(
            "font-display text-[0.82rem] sm:text-[0.95rem] font-bold tracking-[-0.015em] uppercase truncate",
            isLight ? "text-white" : "text-navy-950"
          )}
        >
          Kabila Muteke Armel
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "mt-0.5 text-[0.6rem] sm:text-[0.65rem] font-semibold uppercase tracking-[0.14em] truncate",
              isLight ? "text-gold-300" : "text-gold-600"
            )}
          >
            <span className="sm:hidden">Avocat · Lualaba</span>
            <span className="hidden sm:inline">Avocat · Barreau du Lualaba</span>
          </span>
        )}
      </span>
    </span>
  );
}
