/**
 * KMA LÉGAL — Rayons, élévations et breakpoints officiels (v3.1 — formes Landry Net × palette KMA).
 */
export const RADIUS = {
  none: "0px",
  xs: "0.375rem", // 6px
  sm: "0.625rem", // 10px
  control: "0.875rem", // 14px (champs & contrôles)
  md: "0.875rem", // 14px
  lg: "1.25rem", // 20px (cartes, tableaux & modales)
  full: "9999px", // pill (boutons, badges, tabs, pagination, toast)
} as const;

export const SHADOWS = {
  none: "none",
  xs: "0 1px 2px rgba(18, 33, 38, 0.04)",
  subtle: "0 2px 12px rgba(18, 33, 38, 0.05)",
  card: "0 2px 12px rgba(18, 33, 38, 0.05)",
  hover: "0 14px 40px rgba(18, 33, 38, 0.09)",
  primary: "0 10px 30px rgba(46, 104, 166, 0.22)",
  dropdown: "0 12px 32px rgba(18, 33, 38, 0.12)",
  modal: "0 14px 40px rgba(18, 33, 38, 0.18)",
} as const;

export const BREAKPOINTS = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
} as const;
