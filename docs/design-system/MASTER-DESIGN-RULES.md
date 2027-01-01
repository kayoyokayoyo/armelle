# MASTER DESIGN RULES — KMA LÉGAL (v3.0 « Editorial Clarity »)

**Document maître permanent destiné à tous les agents IA, designers et développeurs intervenant sur la plateforme KMA Légal.**

## 1. Principe directeur

**OBSERVER → COMPRENDRE → RÉUTILISER → CONCEVOIR → DÉVELOPPER → CONTRÔLER.**

Direction visuelle **Editorial Clarity** : une interface claire, aérée, contemporaine et institutionnelle reposant sur des fonds blancs purs, des bandes gris glacé très douces (`#F4F7FA`), des visuels photographiques sobres, un bleu d'action franc (`#2E68A6`) et un pied de page ardoise sombre (`#122126`).

## 2. Règles obligatoires

1. **Observer avant de modifier** : consulter `src/app/globals.css`, `src/design-system/tokens/`, `src/design-system/components/`.
2. **Consommer les tokens sémantiques** : privilégier les classes Tailwind dérivées du thème (`bg-surface`, `bg-surface-tint`, `bg-navy-950`, `text-foreground`, `text-muted`, `text-action-500`, `border-border-subtle`, `border-border-strong`) et les classes utilitaires globales (`btn-primary`, `btn-secondary`, `btn-brand`, `btn-ghost-light`, `btn-gold-outline`, `eyebrow`, `link-arrow`, `surface-card`, `skeleton-shimmer`).
3. **Fondations officielles v3.0** :
   - **Surfaces** : blanc `#FFFFFF`, gris glacé `#F4F7FA`, bandeau doux `#ECF1F6`, ardoise sombre `#122126` (footer, barre latérale privée, scrim hero).
   - **Action principale** : bleu `#2E68A6`, hover `#245488`, active `#1B416B`, fond léger `#EDF4FB`, bordure `#C7DDF2`.
   - **Textes** : titres `#18293A`, corps `#4A5A6B`, secondaire `#64748B`, placeholder `#8594A6`.
   - **Bordures** : subtile `#E4EAF1`, forte `#CFD9E4`.
   - **Statuts** : succès `#0F7652`, alerte `#9A5B13`, erreur `#B42318`, info `#2E68A6`.
   - **Duo typographique** : **Plus Jakarta Sans** (titres, display) + **Inter** (textes courants, UI).
   - **Rayons (v3.1 — formes légères Landry Net × palette KMA)** : `10px` (miniatures/éléments compacts), `14px` (champs, sélecteurs, alertes, navigation active), `20px` (cartes, tableaux, modales, états vides/erreurs), `9999px` (pill : boutons, badges, onglets, pagination, toast).
   - **Règle unique des boutons** : pill `rounded-full`, hauteur de référence `--btn-height: 44px`, `--btn-padding-x: 1.25rem`, `--btn-font-size: 0.875rem`, `white-space: nowrap`, `active:scale-[0.98]`. Aucune surcharge de taille individuelle par page.
4. **Sobriété & hiérarchie** :
   - Éviter toute surcharge décorative (pas de bordures dorées lourdes, pas de halos lumineux, pas d'ombres marquées).
   - Alterner proprement bandes blanches et bandes `#F4F7FA` pour créer un rythme lisible.
   - Conserver un contraste élevé (WCAG AA) sur tous les textes, y compris les eyebrows sur fond sombre (`#A9C7E6`).
5. **Contrôle obligatoire avant clôture** : vérifier `pnpm typecheck`, `pnpm lint`, `pnpm build`, contrastes, responsive et cohérence visuelle.

## 3. Périmètre métier protégé

- Identité officielle : **KMA Légal** · *Conseil • Assistance • Défense* · **Barreau du Lualaba** · **Kolwezi, Lualaba — RDC** · `kabilaarmel@gmail.com`
- Slogan : *« Justice. Droit. Confiance. »*
- **Présentation exclusivement institutionnelle** : aucun nom de personne dans l'interface publique, les titres, les métadonnées ou les images de partage.
- **Aucun faux témoignage** : la section déontologique indique explicitement que seuls des témoignages réels et autorisés peuvent être publiés.
- **Rôles uniquement** : Avocat (propriétaire/administrateur) et Client.
- **Exclusions strictes** : aucun module financier, aucune page publique « Rendez-vous », aucune réservation automatique de créneau, aucun paiement en ligne, aucun module Documents ni Modèles/Génération d'actes.

## 4. Documents compagnons

- [FOUNDATIONS.md](./FOUNDATIONS.md)
- [COMPONENTS.md](./COMPONENTS.md)
- [PATTERNS.md](./PATTERNS.md)
- [RESPONSIVE.md](./RESPONSIVE.md)
- [ACCESSIBILITY.md](./ACCESSIBILITY.md)
- [CHANGELOG.md](./CHANGELOG.md)
