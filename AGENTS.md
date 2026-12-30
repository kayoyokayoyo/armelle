# AGENTS.md — Instructions permanentes du dépôt KMA Légal

Avant toute intervention sur une page, un composant, un style ou une interface (publique ou privée), **lire impérativement** :

- [`docs/design-system/MASTER-DESIGN-RULES.md`](docs/design-system/MASTER-DESIGN-RULES.md)

Règles absolues :
1. **Observer avant d'écrire** : examiner les pages, tokens et composants existants (`src/design-system/` et `src/app/globals.css`).
2. **Respecter le Design System KMA Légal** : bleu nuit `#0E1E38`, bleu secondaire `#162B4D`, bleu action `#204A87`, or champagne `#C5A467` (détails discrets), fond clair `#F6F8FB`, texte `#112036` / `#5B677B`, bordure `#E3E8F0`, police **Playfair Display** pour les titres et **Inter** pour les textes.
   - **Règle globale des boutons** : tous les boutons (`btn-primary`, `btn-secondary`, `btn-brand`, `btn-ghost-light`, `btn-gold-outline`) sont gouvernés uniquement par la règle centrale dans `src/app/globals.css` (`--btn-height: 42px`, `--btn-padding-x: 1.25rem`, `--btn-font-size: 0.875rem`, `white-space: nowrap`). **Interdit de modifier la taille, la hauteur ou le padding d'un bouton individuellement sur une page.**
3. **Périmètre métier strict** :
   - Identité officielle : **KMA Légal** (`Conseil • Assistance • Défense`, `Barreau du Lualaba`, `Kolwezi, Lualaba — RDC`, `kabilaarmel@gmail.com`).
   - Ne jamais afficher de nom de personne sur l'interface publique, les titres, les métadonnées ou les images de partage.
   - Ne jamais inventer de coordonnées, diplômes, témoignages ou spécialités non confirmées.
   - **Aucune page publique « Rendez-vous »**.
   - **Aucun module financier**.
   - Rôles prévus uniquement : **Avocat (propriétaire/administrateur)** et **Client**.
