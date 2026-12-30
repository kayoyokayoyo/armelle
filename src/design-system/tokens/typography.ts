/**
 * KMA LÉGAL — Échelle typographique officielle (v3.0).
 * Duo éditorial moderne : Plus Jakarta Sans (titres) + Inter (textes & UI).
 */
export const TYPOGRAPHY = {
  families: {
    display:
      'var(--font-jakarta), "Plus Jakarta Sans", var(--font-inter), "Inter", system-ui, sans-serif',
    serif:
      'var(--font-jakarta), "Plus Jakarta Sans", var(--font-inter), "Inter", system-ui, sans-serif',
    sans: 'var(--font-inter), "Inter", system-ui, -apple-system, sans-serif',
  },
  scale: {
    display: { size: "clamp(2.25rem, 4.4vw, 3.25rem)", lineHeight: "1.12", tracking: "-0.028em", weight: 700, family: "display" },
    h1: { size: "clamp(1.9rem, 3.4vw, 2.75rem)", lineHeight: "1.15", tracking: "-0.025em", weight: 700, family: "display" },
    h2: { size: "clamp(1.5rem, 2.5vw, 2.05rem)", lineHeight: "1.2", tracking: "-0.02em", weight: 700, family: "display" },
    h3: { size: "clamp(1.15rem, 1.8vw, 1.375rem)", lineHeight: "1.28", tracking: "-0.015em", weight: 700, family: "display" },
    h4: { size: "1.0625rem", lineHeight: "1.35", tracking: "-0.01em", weight: 600, family: "display" },
    h5: { size: "0.9375rem", lineHeight: "1.4", tracking: "0", weight: 600, family: "sans" },
    bodyLarge: { size: "1.0625rem", lineHeight: "1.65", tracking: "0", weight: 400, family: "sans" },
    body: { size: "0.96875rem", lineHeight: "1.65", tracking: "0", weight: 400, family: "sans" },
    bodySmall: { size: "0.875rem", lineHeight: "1.55", tracking: "0", weight: 400, family: "sans" },
    caption: { size: "0.75rem", lineHeight: "1.45", tracking: "0.01em", weight: 500, family: "sans" },
    label: { size: "0.75rem", lineHeight: "1.4", tracking: "0.08em", weight: 600, family: "sans" },
    button: { size: "0.875rem", lineHeight: "1", tracking: "0", weight: 600, family: "sans" },
    overline: { size: "0.72rem", lineHeight: "1.4", tracking: "0.12em", weight: 700, family: "sans" },
  },
} as const;
