/**
 * KMA LÉGAL — Palettes primitives officielles (v3.0).
 * Direction : Editorial Clarity (clair, aéré, institutionnel).
 * Source de vérité synchronisée avec `src/app/globals.css`.
 */
export const PRIMITIVE_COLORS = {
  /** Ardoise sombre (footer, sidebar, scrim hero) */
  slateDark: {
    950: "#122126",
    900: "#18293A",
    800: "#22384D",
  },
  /** Alias rétrocompatible */
  navy: {
    950: "#122126",
    900: "#18293A",
    800: "#22384D",
    700: "#2E68A6",
    600: "#3D7BC0",
  },
  /** Bleu d'action principal */
  action: {
    700: "#1B416B",
    600: "#245488",
    500: "#2E68A6",
    400: "#4A82BE",
    200: "#C7DDF2",
    100: "#EDF4FB",
  },
  /** Surfaces neutres claires */
  ivory: {
    50: "#FFFFFF",
    100: "#F4F7FA",
    200: "#E4EAF1",
    300: "#CFD9E4",
  },
  /** Surfaces explicites v3.0 */
  surface: {
    base: "#FFFFFF",
    soft: "#F4F7FA",
    tint: "#ECF1F6",
    border: "#E4EAF1",
    borderStrong: "#CFD9E4",
  },
  /** Neutres typographiques */
  stone: {
    900: "#18293A",
    700: "#334456",
    600: "#4A5A6B",
    500: "#64748B",
    400: "#8594A6",
    300: "#CFD9E4",
    200: "#E4EAF1",
  },
  /** Accent patrimonial discret (optionnel, usage rare) */
  champagne: {
    600: "#967B44",
    500: "#B89A5E",
    300: "#DFD0AE",
  },
  /** Alias rétrocompatible orienté bleu action */
  gold: {
    600: "#245488",
    500: "#2E68A6",
    400: "#5A8FC4",
    300: "#A9C7E6",
    200: "#EDF4FB",
  },
  status: {
    success: {
      text: "#0F7652",
      bg: "#ECFDF5",
      border: "#A7F3D0",
    },
    warning: {
      text: "#9A5B13",
      bg: "#FEF7EA",
      border: "#F5D6A3",
    },
    error: {
      text: "#B42318",
      bg: "#FEF0F0",
      border: "#F4C7C3",
    },
    info: {
      text: "#2E68A6",
      bg: "#EDF4FB",
      border: "#C7DDF2",
    },
  },
  white: "#FFFFFF",
} as const;
