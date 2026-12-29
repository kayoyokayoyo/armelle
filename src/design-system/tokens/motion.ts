/**
 * KMA JURIDIQUE — Animations, couches z-index et tailles d'icônes officielles (v2.0.0).
 */
export const MOTION = {
  duration: {
    fast: 150,
    normal: 220,
    slow: 320,
  },
  easing: {
    standard: [0.22, 1, 0.36, 1] as const,
  },
} as const;

export const Z_INDEX = {
  base: 0,
  header: 30,
  overlay: 40,
  navigation: 50,
  modal: 70,
  toast: 80,
  skipLink: 100,
} as const;

export const ICON_SIZES = {
  xs: "h-3.5 w-3.5",
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
  xl: "h-8 w-8",
} as const;
