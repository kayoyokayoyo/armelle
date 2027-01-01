# AGENTS.md — Instructions permanentes du dépôt KMA Légal

Avant toute intervention sur une page, un composant, un style ou une interface (publique ou privée), **lire impérativement** :

- [`docs/design-system/MASTER-DESIGN-RULES.md`](docs/design-system/MASTER-DESIGN-RULES.md)

Règles absolues :
1. **Observer avant d'écrire** : examiner les pages, tokens et composants existants (`src/design-system/` et `src/app/globals.css`).
2. **Respecter le Design System KMA Légal v3.0 « Editorial Clarity »** :
   - Blanc pur `#FFFFFF`, surface douce `#F4F7FA`, surface bandeau `#ECF1F6`.
   - Bleu action `#2E68A6` (hover `#245488`, active `#1B416B`, tint `#EDF4FB`).
   - Ardoise sombre `#122126` (footer, barre latérale privée, scrim hero).
   - Texte `#18293A` (titres), `#4A5A6B` (corps), `#64748B` (secondaire), bordure `#E4EAF1`.
   - Duo typographique : **Plus Jakarta Sans** (titres) + **Inter** (textes et UI).
   - **Règle globale des boutons (v3.1)** : tous les boutons (`btn-primary`, `btn-secondary`, `btn-brand`, `btn-ghost-light`, `btn-gold-outline`) et primitives (`Button`, `ButtonLink`, `LoadingButton`) sont gouvernés par `src/app/globals.css` et `src/design-system/components/primitives.tsx` (`--btn-radius: 9999px` pill, `--btn-height: 44px`, tailles `sm 38px / md 44px / lg 48px`, `white-space: nowrap`, aucun bouton noir).
3. **Périmètre métier strict** :
   - Identité officielle : **KMA Légal** (`Conseil • Assistance • Défense`, `Barreau du Lualaba`, `Kolwezi, Lualaba — RDC`, `kabilaarmel@gmail.com`).
   - Ne jamais afficher de nom de personne sur l'interface publique, les titres, les métadonnées ou les images de partage.
   - Ne jamais inventer de coordonnées, diplômes, témoignages ou spécialités non confirmées.
   - **Aucune page publique « Rendez-vous »**.
   - **Aucun module financier**.
   - **Aucun module Documents ni Modèles/Génération d'actes**.
   - Rôles prévus uniquement : **Avocat (propriétaire/administrateur)** et **Client**.
