/**
 * KMA LÉGAL — Palettes primitives officielles (v2.1).
 * Direction : Modern Legal Prestige.
 * Source de vérité synchronisée avec `src/app/globals.css`.
 */
export const PRIMITIVE_COLORS = {
  navy: {
    950: "#0E1E38",
    900: "#162B4D",
    800: "#1E3A63",
    700: "#204A87",
    600: "#2D5EA3",
  },
  /** Surfaces neutres claires */
  ivory: {
    50: "#FFFFFF",
    100: "#F6F8FB",
    200: "#E3E8F0",
    300: "#CDD6E3",
  },
  /** Neutres typographiques */
  stone: {
    900: "#112036",
    700: "#334155",
    600: "#5B677B",
    500: "#5B677B",
    400: "#8E9BAE",
    300: "#CDD6E3",
    200: "#E3E8F0",
  },
  /** Or champagne (détails subtils) */
  gold: {
    600: "#9E7F43",
    500: "#C5A467",
    400: "#D6B982",
    300: "#E3CFA3",
    200: "#F3E9D4",
  },
  status: {
    success: {
      text: "#067647",
      bg: "#ECFDF3",
      border: "#ABEFC6",
    },
    warning: {
      text: "#92400E",
      bg: "#FEF3C7",
      border: "#FDE68A",
    },
    error: {
      text: "#B42318",
      bg: "#FEE4E2",
      border: "#FECDCA",
    },
    info: {
      text: "#204A87",
      bg: "#EDF3FA",
      border: "#CCD9EC",
    },
  },
  white: "#FFFFFF",
} as const;
