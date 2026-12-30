/**
 * KMA LÉGAL — Rayons, élévations et breakpoints officiels (v3.0).
 */
export const RADIUS = {
  none: "0px",
  xs: "0.25rem", // 4px
  control: "0.375rem", // 6px (boutons & champs)
  sm: "0.5rem", // 8px
  md: "0.75rem", // 12px (cartes)
  lg: "1rem", // 16px (panneaux / médias)
  full: "9999px",
} as const;

export const SHADOWS = {
  none: "none",
  xs: "0 1px 2px rgba(18, 33, 38, 0.04)",
  subtle: "0 2px 10px rgba(18, 33, 38, 0.03)",
  card: "0 2px 12px rgba(18, 33, 38, 0.04)",
  hover: "0 14px 32px rgba(18, 33, 38, 0.08)",
  dropdown: "0 12px 32px rgba(18, 33, 38, 0.12)",
  modal: "0 24px 60px rgba(18, 33, 38, 0.2)",
} as const;

export const BREAKPOINTS = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
} as const;
