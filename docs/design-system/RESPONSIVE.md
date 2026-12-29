# RESPONSIVE — Comportement multi-écrans

## Breakpoints officiels
- `sm`: `640px`
- `md`: `768px`
- `lg`: `1024px`
- `xl`: `1280px`
- `2xl`: `1536px`

## Règles clés
- **Header public** : menu horizontal complet dès `xl` (`1280px`) ; panneau mobile/tablette animé en dessous.
- **Grilles éditoriales** : 1 colonne sur mobile, 2 sur tablette, 3 ou 4 sur desktop selon la densité.
- **Tableaux de données** : conteneur `overflow-x-auto` et largeur minimale contrôlée afin d'éviter la compression illisible des colonnes.
- **Sidebar privée** : colonne fixe `240px–260px` dès `md`/`lg`, empilée proprement sur mobile.
- **Formulaires** : 1 colonne sur mobile, 2 colonnes sur `sm+` uniquement pour les champs courts couplés (ex. nom / email).
- Aucun débordement horizontal toléré (`overflow-x: clip` sur `body`).
