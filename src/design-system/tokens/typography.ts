/**
 * KMA LÉGAL — Échelle typographique officielle.
 * Duo éditorial : Playfair Display (titres) + Inter (textes & UI).
 */
export const TYPOGRAPHY = {
  families: {
    serif: 'var(--font-playfair), "Playfair Display", Georgia, Cambria, serif',
    sans: 'var(--font-inter), "Inter", system-ui, -apple-system, sans-serif',
  },
  scale: {
    display: { size: "clamp(2.35rem, 4.8vw, 3.85rem)", lineHeight: "1.1", tracking: "-0.02em", weight: 700, family: "serif" },
    h1: { size: "clamp(2rem, 3.8vw, 3rem)", lineHeight: "1.14", tracking: "-0.02em", weight: 700, family: "serif" },
    h2: { size: "clamp(1.75rem, 2.8vw, 2.35rem)", lineHeight: "1.18", tracking: "-0.015em", weight: 700, family: "serif" },
    h3: { size: "clamp(1.25rem, 2vw, 1.5rem)", lineHeight: "1.26", tracking: "-0.01em", weight: 700, family: "serif" },
    h4: { size: "1.125rem", lineHeight: "1.34", tracking: "-0.01em", weight: 600, family: "serif" },
    h5: { size: "0.95rem", lineHeight: "1.35", tracking: "0", weight: 600, family: "sans" },
    bodyLarge: { size: "1.0625rem", lineHeight: "1.68", tracking: "0", weight: 400, family: "sans" },
    body: { size: "0.9375rem", lineHeight: "1.65", tracking: "0", weight: 400, family: "sans" },
    bodySmall: { size: "0.875rem", lineHeight: "1.55", tracking: "0", weight: 400, family: "sans" },
    caption: { size: "0.75rem", lineHeight: "1.45", tracking: "0.01em", weight: 500, family: "sans" },
    label: { size: "0.75rem", lineHeight: "1.4", tracking: "0.08em", weight: 600, family: "sans" },
    button: { size: "0.9375rem", lineHeight: "1", tracking: "0", weight: 600, family: "sans" },
    overline: { size: "0.75rem", lineHeight: "1.4", tracking: "0.16em", weight: 600, family: "sans" },
  },
} as const;
