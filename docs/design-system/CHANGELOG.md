# CHANGELOG — KMA Légal Design System

## v3.1.0 — Landry Net Clarity × Palette KMA Légal (2027-01-01)

Harmonisation complète des formes, de la légèreté UX et du mode sombre sur l'ensemble du site et des espaces privés, tout en conservant la palette institutionnelle KMA Légal (`#2E68A6`, `#122126`, `#18293A`, `#4A5A6B`, `#F4F7FA`, `#E4EAF1`) et le duo **Plus Jakarta Sans + Inter** :

- **Formes & rayons** : boutons, badges, onglets et pagination en pilule (`rounded-full`), champs et alertes en `14px`, cartes, tableaux et modales en `20px`, ombres adoucies (`--shadow-primary`).
- **Suppression des boutons/onglets noirs** : tous les onglets actifs (`Tabs`, `UnderlineTabs`) et variantes de boutons (`secondary`, `.btn-brand`, `LoadingButton`) sont harmonisés en bleu `#2E68A6` ou contour clair.
- **Mode sombre Tailwind v4 corrigé** : ajout de `@custom-variant dark (&:where(.dark, .dark *));` dans `globals.css` pour que `.dark` suive exclusivement le bouton de thème (fin des mélanges noir/blanc).
- **Badges à contraste renforcé** : suppression du point décoratif et palettes nettes en mode clair et sombre.
- **Header privé affiné** : icônes compactes uniformes `h-8 w-8 rounded-full` (mode sombre, cloche, avatar), salutations personnelles retirées des tableaux de bord.
- **Séparation formulaire / liste** : les créations (`clients`, `dossiers`, `agenda`, `documents`) passent toutes par une `AppModal`, avec confirmations `ConfirmModal` pour les actions sensibles et retour sonore discret (`feedback-sound.ts`).
- **Messagerie temps réel & présence** : refonte master-detail verrouillée dans le viewport (style WhatsApp / Landry Net), coches de lecture (`✓` / `✓✓`), réception instantanée double couche (Supabase Broadcast + `postgres_changes`), statut réel **`En ligne`** / **`Vu il y a…`** (`presence-context.tsx`, `/api/presence/heartbeat`, migration `202701010001_user_presence.sql`).
- **Notifications temps réel** : retrait immédiat des notifications lues dans `NotificationsBell`.
- **Pages de détail & nettoyage** : `consultation` en 2 colonnes desktop, `agenda` en tableau desktop + liste mobile avec page détail `/espace-avocat/agenda/[id]`, fiche `client` unifiée en un bloc `divide-y`, `activation` avec connexion automatique directe vers `/espace-client`, suppression complète du module « Tâches ».
- **Témoignages publics** : grille 3 cartes conforme à la déontologie (`src/content/testimonials.ts`).

## v3.0.0 — Editorial Clarity (2026-12-30)

Refonte complète du Design System inspirée d'une direction éditoriale claire, moderne et professionnelle :

- **Palette** : passage à un duo blanc pur (`#FFFFFF`) / gris glacé doux (`#F4F7FA`) / bandeau (`#ECF1F6`), bleu action franc (`#2E68A6`) et ardoise sombre (`#122126`) pour le pied de page et la barre latérale privée.
- **Typographie** : adoption du duo **Plus Jakarta Sans** (titres) + **Inter** (textes et UI) pour une lisibilité contemporaine et cohérente.
- **Composants** : refonte de `BrandMark`, `SiteHeader`, `SiteFooter`, `PageHero`, `CtaBanner`, `HomeTrackingBox` et alignement de `src/design-system/components/primitives.tsx` sur la règle centrale des boutons (`globals.css`).
- **Page d'accueil (`/`)** : nouvelle architecture inspirée de la capture de référence (hero photographique aligné à gauche avec flèche basse, 2 piliers centrés, 3 sections éditoriales alternées en zig-zag, vitrine institutionnelle centrée, grille de cartes blanches sur fond `#F4F7FA`, encart déontologique sobre, grille d'actualités 3 colonnes, bandeau de suivi centré `#ECF1F6`, footer sombre 3 colonnes).
- **Harmonisation globale** : remplacement des anciens codes couleur codés en dur dans les pages publiques, formulaires et composants d'espaces privés.
- **Documentation** : réécriture complète et cohérente de `AGENTS.md` et de tous les fichiers `docs/design-system/*.md`.

## v2.1.0 — Modern Legal Prestige (archivé)

- Direction précédente à base de bleu nuit profond (`#0E1E38`), or champagne (`#C5A467`) et Playfair Display.

## v2.0.0 — Fondations initiales (archivé)

- Première version documentée du design system (Lora + Inter).
