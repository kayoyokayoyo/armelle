# FOUNDATIONS — Design System KMA JURIDIQUE v1.0.0

## Direction artistique : Legal Editorial Premium

Équilibre entre cabinet juridique institutionnel haut de gamme et logiciel professionnel sobre.

## 1. Couleurs (`src/design-system/tokens/colors.ts` & `src/app/globals.css`)

- **Primary** : `navy-900` (`#111D32`) · Hover `navy-800` (`#1B2A45`) · Active `navy-950` (`#0B1424`)
- **Accent** : `gold-500` (`#A6854C`) · Texte accessible sur clair `gold-600` (`#8F703A`) — usage discret uniquement
- **Surfaces** : `ivory-50` (`#FBFAF7`), `ivory-100` (`#F6F3EC`), `surface-elevated` (`#FFFFFF`)
- **Neutres chauds** : `stone-900` (`#1D1C19`) à `stone-200` (`#DDD7CC`)
- **Statuts désaturés** :
  - `success` : `#245B43` (fond `#EDF5F1`, bordure `#B8D6C7`)
  - `warning` : `#8C5E1A` (fond `#FAF3E6`, bordure `#E5CFA3`)
  - `error` : `#8B2626` (fond `#F9EEEE`, bordure `#E3BEBE`)
  - `info` : `#1E4368` (fond `#EDF2F7`, bordure `#BFD0E0`)

## 2. Typographie (`src/design-system/tokens/typography.ts`)

- **Display / Titres éditoriaux** : `Cormorant Garamond` (400, 500, 600 ; normal & italic)
- **Interface / Corps** : `Inter` (400, 500, 600)
- **Échelle** : Display, H1–H5, Body Large, Body (`15px`), Body Small (`14px`), Caption (`12px`), Label (`12px` tracked), Button (`12px` majuscules), Overline (`11px` majuscules).

## 3. Espacements & Dimensions

- Unité de base **4 px** : `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`.
- Conteneur public : `80rem` (`1280px`).
- Largeur de lecture article : `56rem` (`896px`).
- Sidebar privée : `16.25rem` (`260px`) · Header applicatif : `4rem` (`64px`).
- Hauteur champ standard : `2.75rem` (`44px`).

## 4. Rayons & Élévations

- Rayons : `0px` (images, règles, grands panneaux), `2px` (boutons, champs, badges), `4px` (cartes privées, modales), `9999px` (avatars et indicateurs circulaires).
- Ombres : quasi-plates sur le site public ; ombres légères réservées aux éléments flottants (`dropdown`, `modal`, `toast`).
