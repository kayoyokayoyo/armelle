/**
 * KMA JURIDIQUE — Palettes primitives officielles (v2.0.0).
 * Direction : Modern Institutional White & Deep Slate Blue.
 * Source de vérité synchronisée avec `src/app/globals.css`.
 */
export const PRIMITIVE_COLORS = {
  navy: {
    950: "#0f1f33",
    900: "#162b45",
    800: "#1f3c5f",
    700: "#2b5482",
    600: "#386ca6",
  },
  /** Surfaces neutres claires (alias historique `ivory` conservé pour compatibilité) */
  ivory: {
    50: "#ffffff",
    100: "#f4f7fa",
    200: "#e8eef5",
    300: "#d5dfea",
  },
  /** Neutres froids modernes (slate) */
  stone: {
    900: "#0f172a",
    700: "#334155",
    600: "#475569",
    500: "#64748b",
    400: "#94a3b8",
    300: "#cbd5e1",
    200: "#e2e8f0",
  },
  /** Accent bleu institutionnel (alias historique `gold` conservé pour compatibilité) */
  gold: {
    600: "#1d5ca0",
    500: "#2b6cb0",
    400: "#4a86c8",
    300: "#90b8e5",
    200: "#dbe9f8",
  },
  status: {
    success: {
      text: "#1b6b4b",
      bg: "#eef7f3",
      border: "#b7dccb",
    },
    warning: {
      text: "#9a5b13",
      bg: "#fdf5ea",
      border: "#ebd0ab",
    },
    error: {
      text: "#a12626",
      bg: "#fdf0f0",
      border: "#ecc1c1",
    },
    info: {
      text: "#1d5ca0",
      bg: "#eff5fc",
      border: "#c1d8f2",
    },
  },
  white: "#ffffff",
} as const;
