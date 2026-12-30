# RESPONSIVE — KMA Légal Design System (v3.0)

| Tranche | Breakpoint | Grilles | Marges latérales |
| :--- | :--- | :--- | :--- |
| Mobile | `< 768px` | 1 colonne (cartes empilées, footer 2 col pour nav/domaines) | `20px` (`px-5`) |
| Tablette | `768px – 1023px` | 2 colonnes (domaines, formulaires larges) | `32px` (`md:px-8`) |
| Ordinateur | `≥ 1024px` | 3 colonnes (domaines, actualités), conteneur max `1140px` | `24px` (`lg:px-6`) |

## Comportements clés

- **Header** : menu hamburger + tiroir déroulant `< 1024px`, navigation horizontale centrée `≥ 1024px`.
- **Hero** : hauteur minimale `470px` mobile / `530px` desktop, bouton de scroll visible à partir de `sm`.
- **Zig-zag éditorial** : empilé verticalement sur mobile, alterné gauche/droite dès `md:grid-cols-12`.
- **Bandeau de suivi** : champ et bouton empilés sur mobile, côte à côte dès `sm:flex-row`.
- **Espaces privés** : sidebar rétractable desktop (`252px` ↔ `72px`) et tiroir mobile `< 1024px`.
