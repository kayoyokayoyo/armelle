/**
 * KMA LÉGAL — Échelle d'espacements (base 4 px) et dimensions de layout (v3.1).
 */
export const SPACING = {
  1: "0.25rem", // 4px
  2: "0.5rem", // 8px
  3: "0.75rem", // 12px
  4: "1rem", // 16px
  5: "1.25rem", // 20px
  6: "1.5rem", // 24px
  8: "2rem", // 32px
  10: "2.5rem", // 40px
  12: "3rem", // 48px
  16: "4rem", // 64px
  20: "5rem", // 80px
  24: "6rem", // 96px
} as const;

export const LAYOUT_DIMENSIONS = {
  containerMax: "75rem", // 1200px
  workspaceMax: "90rem", // 1440px
  readingMax: "56rem", // 896px
  publicHeaderHeight: "4.25rem", // 68px
  appHeaderHeight: "4.25rem", // 68px
  sidebarWidth: "16rem", // 256px
  sidebarCollapsedWidth: "4.5rem", // 72px
  inputHeight: "2.75rem", // 44px
  sectionPadding: "clamp(4rem, 6.5vw, 5.5rem)",
} as const;
