# COMPONENTS — KMA Légal Design System (v3.1)

Tous les composants consomment exclusivement les tokens définis dans `src/app/globals.css` et `src/design-system/tokens/`.

## 1. Boutons (style pilule `rounded-full`)

- Rayon : `9999px` (`--btn-radius`)
- Hauteur de référence : `44px` (`--btn-height`), tailles `sm` (`38px`), `md` (`44px`), `lg` (`48px`) dans `Button` / `ButtonLink` / `LoadingButton`
- Retour tactile : `active:scale-[0.98]`, `white-space: nowrap`, **aucun bouton noir** (tout est harmonisé en bleu `#2E68A6` ou contour clair)

| Classe / Variante | Usage |
| :--- | :--- |
| `.btn-primary` / `primary` | Action principale (bleu `#2E68A6`, texte blanc, `--shadow-primary`) |
| `.btn-secondary` / `outline` | Action secondaire (fond blanc, bordure `#CFD9E4`, hover bleu) |
| `.btn-brand` | Aligné sur le bleu institutionnel `#2E68A6` |
| `.btn-ghost-light` | Action secondaire sur photo/hero sombre (verre translucide blanc) |
| `.btn-gold-outline` | Action tertiaire douce (fond `#EDF4FB`, texte `#245488`) |
| `danger` | Action destructive (fond rouge clair, bordure rouge, texte rouge) |

## 2. Formulaires (`src/design-system/components/forms.tsx`)

- **`Input`, `Textarea`, `Select`** : rayon `14px` (`--radius-md`), hauteur minimale `44px`, `useId()` automatique, wrapper `FieldWrapper` avec label `text-xs font-medium`, astérisque `*`, `hint` et `error` (`role="alert"`), anneau de focus `#2E68A6`.
- **`Checkbox`, `Switch`, `FileUploadZone`** : alignés sur les tokens v3.1 (`rounded-[20px]` pour la zone de dépôt).

## 3. Primitives UI (`src/design-system/components/primitives.tsx`)

- **`Button`**, **`ButtonLink`**, **`buttonClassName`**, **`IconButton`** (`rounded-full`)
- **`Badge`** : pills `rounded-full` sans point décoratif, bordures et fonds à contraste renforcé en mode clair et `.dark` (`neutral`, `info`, `success`, `warning`, `error`)
- **`Tag`**, **`Avatar`**
- **`Alert`** (`rounded-[14px]`, 4 variantes)
- **`Card`** (`rounded-[20px]`, variantes `default`, `subtle`, `interactive`, `dark`)
- **`Tabs`** : onglets pilules `rounded-full` (actif en bleu `#2E68A6` + compteur optionnel)
- **`Modal`**, **`ConfirmModal`** (`rounded-[20px]`, `useId()`, scroll lock, `Escape`)
- **`Drawer`** (scroll lock, `Escape`)
- **`Pagination`** (boutons circulaires `h-9 w-9`)
- **`Toast`** (inline) et **`FloatingToast`** (notification flottante sombre `bottom-5 right-5`, fermeture auto `4s`)
- **`EmptyState`**, **`LoadingState`**, **`Skeleton`**, **`ErrorState`** (`rounded-[20px]`)

## 4. Tableaux & données (`src/design-system/components/data-display.tsx`)

- Primitives composables : **`Table`**, **`TableHeader`**, **`TableBody`**, **`TableRow`**, **`TableHead`**, **`TableCell`** (`rounded-[20px]`, bordure fine `#E4EAF1`).
- **`DataTable`**, **`StatCard`**, **`ProgressBar`**, **`StatusIndicator`**, **`Timeline`**, **`ActivityFeed`**.

## 5. Modales animées & chargement (`src/components/ui/`)

- **`AppModal`**, **`SuccessModal`**, **`ConfirmDeleteModal`** (`action-modals.tsx`) : `rounded-[20px]`, boutons `rounded-full`, animations `framer-motion`.
- **`LoadingButton`**, **`EmptyState`**, **`ErrorState`**, **`SplashLoader`**, **`TableSkeleton`**, **`DashboardSkeleton`** (`loading.tsx`).
- **Retour sonore discret** : `playFeedbackSound("success" | "error" | "info")` (`src/components/private/feedback-sound.ts`, Web Audio API).

## 6. Espaces privés (`src/components/private/`)

- **`WorkspaceShell`** : barre latérale ardoise sombre `#122126` (`w-64`), header sticky `60px/68px` avec icônes compactes **`h-8 w-8 rounded-full`** (mode sombre `ThemeToggle`, notifications `NotificationsBell`, avatar `MK`).
- **`NotificationsBell`** : temps réel (`postgres_changes` sur `notifications`) avec retrait immédiat de la liste dès la lecture.
- **`PresenceProvider`** (`presence-context.tsx`) : présence temps réel (`kma-presence`) + suivi `last_seen_at` via `/api/presence/heartbeat`.
- **`MessagingWorkspace`** : interface master-detail verrouillée dans le viewport (style WhatsApp / Landry Net), cochet d'envoi/reçu/lu (`✓` / `✓✓`), spinner d'envoi (`Loader2`), réception instantanée double couche (Broadcast + `postgres_changes`), pastille verte `En ligne` et `Vu il y a…`.
- **Séparation stricte formulaire / liste** : les formulaires d'ajout (`clients`, `dossiers`, `agenda`, `documents`) s'ouvrent dans une **`AppModal`** dédiée.
- **Vues de détail uniformisées** : blocs uniques à séparateurs fins `divide-y` (Dossier, Client, Consultation en 2 colonnes desktop, Rendez-vous).
- **Module « Tâches » supprimé** (remplacé par le KPI `Rendez-vous` sur le tableau de bord avocat).

## 7. Interface publique

- **`BrandMark`**, **`SiteHeader`**, **`SiteFooter`**, **`PageHero`**, **`CtaBanner`**, **`HomeTrackingBox`**.
- **Section Témoignages** (`src/content/testimonials.ts` + `src/app/page.tsx`) : grille 3 cartes `rounded-[20px]` conforme à la déontologie (emplacements anonymes en attente de témoignages réels et autorisés).
