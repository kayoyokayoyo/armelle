# MASTER DESIGN RULES — KMA JURIDIQUE (v1.0.0)

**Document maître permanent destiné à tous les agents IA, designers et développeurs intervenant sur la plateforme KABILA MUTEKE ARMEL — AVOCAT.**

## 1. Principe directeur

**OBSERVER → COMPRENDRE → RÉUTILISER → PROPOSER → VALIDER SI NÉCESSAIRE → DÉVELOPPER → CONTRÔLER.**

Aucune nouvelle tâche ne constitue une autorisation de redessiner librement l'application.

## 2. Règles obligatoires

1. **Observer avant de modifier** : consulter `src/app/globals.css`, `src/design-system/tokens/`, `src/design-system/components/` et la page interne `/design-system`.
2. **Réutiliser en priorité** : avant de créer un composant, vérifier qu'aucun composant existant ne répond déjà au besoin.
3. **Interdiction de modifier sans validation** :
   - Palette officielle (`navy`, `ivory`, `stone`, `gold`, statuts désaturés)
   - Duo typographique (`Cormorant Garamond` + `Inter`)
   - Tokens fondamentaux, rayons (`0px`, `2px`, `4px`), élévations et espacements (base 4 px)
   - Navigation générale, `SiteHeader`, `SiteFooter`, `ApplicationLayoutShell`
4. **Gestion des écarts** : documenter l'incohérence, son impact et les fichiers concernés. Les corrections locales conformes au système peuvent être faites directement ; toute modification des fondations requiert une validation préalable.
5. **Contrôle visuel obligatoire** : vérifier couleurs, typographie, alignements, responsive, états interactifs, contrastes et accessibilité avant de clore une tâche.
6. **Compte rendu obligatoire** : indiquer les écrans inspectés, composants réutilisés/créés, écarts trouvés et la conformité au Design System.

## 3. Périmètre métier protégé

- Identité officielle : **KABILA MUTEKE ARMEL — AVOCAT** · **Barreau du Lualaba** · **Kolwezi, Lualaba — RDC** · `kabilaarmel@gmail.com`
- Slogan : *« La défense de vos droits, notre engagement. »*
- **Rôles uniquement** : Avocat (propriétaire/administrateur) et Client (aucun rôle secrétaire/assistant/collaborateur).
- **Exclusions strictes** : aucun module financier, aucune page publique « Rendez-vous », aucune réservation automatique de créneau, aucun paiement en ligne.

## 4. Documents compagnons

- [FOUNDATIONS.md](./FOUNDATIONS.md)
- [COMPONENTS.md](./COMPONENTS.md)
- [PATTERNS.md](./PATTERNS.md)
- [RESPONSIVE.md](./RESPONSIVE.md)
- [ACCESSIBILITY.md](./ACCESSIBILITY.md)
- [CHANGELOG.md](./CHANGELOG.md)
