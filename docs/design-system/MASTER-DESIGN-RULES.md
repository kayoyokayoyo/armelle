# MASTER DESIGN RULES — KMA LÉGAL (v2.0.0)

**Document maître permanent destiné à tous les agents IA, designers et développeurs intervenant sur la plateforme KMA Légal.**

## 1. Principe directeur

**OBSERVER → COMPRENDRE → RÉUTILISER → PROPOSER → VALIDER SI NÉCESSAIRE → DÉVELOPPER → CONTRÔLER.**

## 2. Règles obligatoires

1. **Observer avant de modifier** : consulter `src/app/globals.css`, `src/design-system/tokens/`, `src/design-system/components/`.
2. **Réutiliser en priorité** : privilégier les classes standardisées (`btn-primary`, `btn-secondary`, `btn-brand`, `gold-rule`, `section-rule`, `skeleton-shimmer`) et composants existants.
3. **Fondations officielles KMA Légal** :
   - Palette : bleu nuit `#0F1F38`, bleu action `#2B6CB0`, or marque `#C9A24D` (détails discrets sur fond foncé uniquement), bleu clair `#EBF2FA`, fond `#F8FAFC`, gris texte `#475569`, bordure `#DCE4EE`, statuts `#067647` / `#92400E` / `#B42318`.
   - Duo typographique : **Lora** (titres) + **Inter** (textes, 16 px courant, 14 px minimum).
   - Espacements : `8, 12, 16, 24, 32, 48 px` ; rayons : `8 px` (boutons/champs), `12 px` (cartes) ; zones tactiles `≥ 44 px`.
   - Responsive : mobile `< 768 px` (1 col, marges 20 px), tablette `768–1023 px` (2 col, marges 32 px), ordinateur `≥ 1024 px` (3 col, contenu `1120 px` max).
4. **Contrôle visuel obligatoire** : vérifier couleurs, typographie, alignements, responsive, états interactifs, contrastes et accessibilité avant de clore une tâche.

## 3. Périmètre métier protégé

- Identité officielle : **KMA Légal** · *Conseil • Assistance • Défense* · **Barreau du Lualaba** · **Kolwezi, Lualaba — RDC** · `kabilaarmel@gmail.com`
- Slogan : *« Justice. Droit. Confiance. »*
- **Présentation exclusivement institutionnelle** : aucun nom de personne dans l'interface publique, les titres, les métadonnées ou les images de partage.
- **Rôles uniquement** : Avocat (propriétaire/administrateur) et Client.
- **Exclusions strictes** : aucun module financier, aucune page publique « Rendez-vous », aucune réservation automatique de créneau, aucun paiement en ligne, aucune FAQ sur l'accueil.

## 4. Documents compagnons

- [FOUNDATIONS.md](./FOUNDATIONS.md)
- [COMPONENTS.md](./COMPONENTS.md)
- [PATTERNS.md](./PATTERNS.md)
- [RESPONSIVE.md](./RESPONSIVE.md)
- [ACCESSIBILITY.md](./ACCESSIBILITY.md)
- [CHANGELOG.md](./CHANGELOG.md)
