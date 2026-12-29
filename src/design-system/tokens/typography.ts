/**
 * KMA JURIDIQUE — Échelle typographique officielle (v2.0.0).
 * Famille unique moderne : Inter (UI & titres).
 */
export const TYPOGRAPHY = {
  families: {
    serif: 'var(--font-inter), "Inter", system-ui, -apple-system, sans-serif',
    sans: 'var(--font-inter), "Inter", system-ui, -apple-system, sans-serif',
  },
  scale: {
    display: { size: "clamp(2.25rem, 4.6vw, 3.75rem)", lineHeight: "1.08", tracking: "-0.03em", weight: 700, family: "sans" },
    h1: { size: "clamp(2rem, 3.8vw, 3rem)", lineHeight: "1.12", tracking: "-0.025em", weight: 700, family: "sans" },
    h2: { size: "clamp(1.75rem, 2.8vw, 2.25rem)", lineHeight: "1.16", tracking: "-0.02em", weight: 700, family: "sans" },
    h3: { size: "clamp(1.25rem, 2vw, 1.5rem)", lineHeight: "1.25", tracking: "-0.015em", weight: 700, family: "sans" },
    h4: { size: "1.125rem", lineHeight: "1.32", tracking: "-0.01em", weight: 600, family: "sans" },
    h5: { size: "0.95rem", lineHeight: "1.35", tracking: "0", weight: 600, family: "sans" },
    bodyLarge: { size: "1.0625rem", lineHeight: "1.65", tracking: "0", weight: 400, family: "sans" },
    body: { size: "0.9375rem", lineHeight: "1.6", tracking: "0", weight: 400, family: "sans" },
    bodySmall: { size: "0.875rem", lineHeight: "1.5", tracking: "0", weight: 400, family: "sans" },
    caption: { size: "0.75rem", lineHeight: "1.45", tracking: "0.01em", weight: 500, family: "sans" },
    label: { size: "0.75rem", lineHeight: "1.4", tracking: "0.08em", weight: 600, family: "sans" },
    button: { size: "0.875rem", lineHeight: "1", tracking: "0", weight: 600, family: "sans" },
    overline: { size: "0.7rem", lineHeight: "1.4", tracking: "0.14em", weight: 600, family: "sans" },
  },
} as const;
