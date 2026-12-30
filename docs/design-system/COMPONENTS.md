# COMPONENTS — KMA Légal Design System (v3.0)

Tous les composants sont conçus pour consommer exclusivement les tokens définis dans `src/app/globals.css` et `src/design-system/tokens/`.

## 1. Boutons (règle globale unique)

Tous les boutons partagent les mêmes dimensions centrales :
- Hauteur fixe : `42px` (`--btn-height`)
- Padding horizontal : `1.25rem` (`--btn-padding-x`)
- Taille texte : `0.875rem` (`14px`), graisse `600`
- Rayon : `6px` (`--btn-radius`)
- Retour à la ligne interdit (`white-space: nowrap`)

| Classe | Usage |
| :--- | :--- |
| `.btn-primary` | Action principale (bleu `#2E68A6`, texte blanc) |
| `.btn-secondary` | Action secondaire sur fond clair (blanc, bordure `#CFD9E4`) |
| `.btn-brand` | Action institutionnelle sombre (`#122126`, texte blanc) |
| `.btn-ghost-light` | Action secondaire sur photo/hero sombre (verre translucide blanc) |
| `.btn-gold-outline` | Action tertiaire douce (fond `#EDF4FB`, texte `#245488`) |

Le composant React `Button` (`src/design-system/components/primitives.tsx`) délègue ses variantes `primary` et `secondary` directement à `.btn-primary` et `.btn-secondary`.

## 2. Navigation & chrome global

- **`BrandMark`** (`src/components/ui/brand-mark.tsx`) : icône carrée arrondie `36×36px` (`rounded-lg`, `#2E68A6` sur clair / translucide sur sombre) + typographie **Plus Jakarta Sans** `KMA Légal`.
- **`SiteHeader`** (`src/components/layout/site-header.tsx`) : barre blanche fine `72px`, bordure inférieure `#E4EAF1`, liens centrés (`Accueil`, `Domaines`, `À propos`, `Actualités`, `Contact`), lien discret `Espace client` + bouton `Consultation`.
- **`SiteFooter`** (`src/components/layout/site-footer.tsx`) : fond ardoise sombre `#122126`, identité à gauche, 3 colonnes structurées (`Navigation`, `Domaines`, `Contact`), barre légale inférieure.

## 3. Composants éditoriaux & de section

- **`PageHero`** (`src/components/ui/page-hero.tsx`) : en-tête épuré sur fond `surface` (`#F4F7FA`) ou `navy-950` (`#122126`), fil d'Ariane optionnel, eyebrow bleu, titre bold, description concise.
- **`CtaBanner`** (`src/components/sections/cta-banner.tsx`) : bandeau centré `surface-tint` (`#ECF1F6`), `rounded-2xl`, double bouton primaire/secondaire.
- **`HomeTrackingBox`** (`src/components/forms/home-tracking-box.tsx`) : panneau centré `surface-tint` (`#ECF1F6`) avec champ de référence blanc et bouton `btn-primary`.

## 4. Primitives UI (`src/design-system/components/primitives.tsx`)

- `Button`, `IconButton`
- `Badge` (pills arrondies `rounded-full` avec tons statutaires `neutral`, `info`, `success`, `warning`, `error`)
- `Tag`
- `Avatar` (`navy`, `ivory`, `gold` remappé sur bleu doux)
- `Card` (`rounded-xl`, bordure `#E4EAF1`, ombre discrète optionnelle)
- `Tabs` (indicateur inférieur `#2E68A6`)
- `Modal` & `Drawer`
- `Toast`, `EmptyState`, `LoadingState`, `Skeleton` (`skeleton-shimmer`), `ErrorState`

## 5. Espaces privés

- **`WorkspaceShell`** (`src/components/private/workspace-shell.tsx`) : barre latérale ardoise sombre `#122126` rétractable, zone principale `#F4F7FA`, en-tête blanc collant.
- **`StatusBadge`, `PageHeader`, `Panel`, `StatCard`, `FeedbackBanner`** (`src/components/private/ui.tsx`) : reprennent les mêmes rayons, bordures et couleurs statutaires v3.0.
