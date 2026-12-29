/**
 * KMA JURIDIQUE — Rayons, élévations et breakpoints officiels (v2.0.0).
 */
export const RADIUS = {
  none: "0px",
  xs: "0.25rem", // 4px
  sm: "0.5rem", // 8px
  md: "0.75rem", // 12px (rounded-xl)
  lg: "1rem", // 16px (rounded-2xl)
  full: "9999px",
} as const;

export const SHADOWS = {
  none: "none",
  xs: "0 1px 2px rgba(15, 31, 51, 0.04)",
  subtle: "0 2px 10px rgba(15, 31, 51, 0.03)",
  card: "0 4px 18px rgba(15, 31, 51, 0.06)",
  hover: "0 14px 32px rgba(15, 31, 51, 0.09)",
  dropdown: "0 12px 32px rgba(15, 31, 51, 0.12)",
  modal: "0 24px 60px rgba(15, 31, 51, 0.22)",
} as const;

export const BREAKPOINTS = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
} as const;
