# ACCESSIBILITY — KMA Légal Design System (v3.0)

## Standards visés

- **Contraste WCAG 2.1 AA** :
  - `#18293A` sur `#FFFFFF` → ratio > 14:1.
  - `#4A5A6B` sur `#FFFFFF` → ratio > 6.9:1.
  - `#FFFFFF` sur `#2E68A6` (boutons primaires) → ratio > 5.7:1.
  - `#A9C7E6` sur `#122126` (eyebrows sombres) → ratio > 9:1.
- **Navigation clavier** :
  - Lien d'évitement *« Aller au contenu principal »* présent en haut du DOM (`src/app/layout.tsx`).
  - Anneau de focus visible global (`outline: 2px solid #2E68A6; outline-offset: 2px`).
  - Fermeture par `Escape` du menu mobile et des tiroirs privés.
- **Sémantique & ARIA** :
  - Un seul `<h1>` par page avec hiérarchie ordonnée `h1 → h2 → h3`.
  - Labels explicites ou `sr-only` sur tous les champs de formulaire (`HomeTrackingBox`, etc.).
  - `role="alert"` pour les erreurs et `role="status"` / `aria-live="polite"` pour les retours dynamiques.
- **Animations** : respect automatique de `prefers-reduced-motion: reduce` dans `src/app/globals.css`.
