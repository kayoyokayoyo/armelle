# FOUNDATIONS — KMA Légal Design System (v3.1)

Source de vérité unique synchronisée entre `src/app/globals.css` et `src/design-system/tokens/`.
Direction : **formes légères et aérées inspirées de Landry Net × palette institutionnelle KMA Légal**.

## 1. Palette de couleurs

### Surfaces & fonds
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-background` | `#FFFFFF` | Fond principal des pages et cartes |
| `--color-surface` | `#F4F7FA` | Bandes d'alternance, grilles de domaines, fond des espaces privés |
| `--color-surface-tint` | `#ECF1F6` | Bandeaux CTA centrés et encart de suivi |
| `--color-navy-950` | `#122126` | Footer public, barre latérale privée, scrim photographique du hero |

### Action principale (bleu institutionnel)
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-action-500` | `#2E68A6` | Boutons primaires, onglets actifs, liens, icônes actives, eyebrow clair |
| `--color-action-600` | `#245488` | État hover des boutons primaires |
| `--color-action-700` | `#1B416B` | État actif / pressé |
| `--color-action-400` | `#4A82BE` | Icônes d'accent sur fond sombre |
| `--color-action-200` | `#C7DDF2` | Bordures douces et eyebrows sur fond sombre (`#A9C7E6`) |
| `--color-action-100` | `#EDF4FB` | Fonds d'icônes, badges info, états subtils |

### Neutres typographiques & bordures
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-foreground` | `#18293A` | Titres principaux et textes forts |
| `--color-stone-700` | `#334456` | Paragraphes éditoriaux longs |
| `--color-muted` | `#4A5A6B` | Textes courants secondaires |
| `--color-muted-soft` | `#64748B` | Légendes, métadonnées |
| `--color-stone-400` | `#8594A6` | Placeholders et icônes discrètes |
| `--color-border-subtle` | `#E4EAF1` | Séparateurs fins, bordures de cartes |
| `--color-border-strong` | `#CFD9E4` | Bordures de champs et états hover |

### Couleurs statutaires (clair & sombre)
| Statut | Mode clair (texte / fond / bordure) | Mode sombre (texte / fond / bordure) |
| :--- | :--- | :--- |
| **Succès** | `#047857` / `#ECFDF5` / `#A7F3D0` | `#6EE7B7` / `#064E3B/60` / `#10B981/50` |
| **Avertissement** | `#B45309` / `#FFFBEB` / `#FDE68A` | `#FDE68A` / `#451A03/60` / `#F59E0B/50` |
| **Erreur** | `#B91C1C` / `#FEF2F2` / `#FECACA` | `#FECACA` / `#450A0A/60` / `#EF4444/50` |
| **Information** | `#1E5693` / `#EDF4FB` / `#C2D9F0` | `#BFDBFE` / `#1E3A5F/70` / `#3B82F6/50` |
| **Neutre** | `#4A5A6B` / `#F1F5F9` / `#CBD5E1` | `#E2E8F0` / `#1D303C` / `#334B5C` |

## 2. Mode sombre piloté par classe (`.dark`)

Dans Tailwind v4 (`src/app/globals.css`), le mode sombre est **strictement piloté par le bouton de thème** via :

```css
@custom-variant dark (&:where(.dark, .dark *));
```

Cela garantit qu'un appareil configuré en thème sombre système ne provoque jamais de mélange noir/blanc lorsque l'application est en mode clair. Les surcharges de surfaces et d'états (`hover`, `active`, `focus-visible`) utilisent `#0D171C` (fond), `#111E25` (bandeau/surface), `#15232B` (cartes), `#1A2C36` / `#1D303C` (hover/élévation), `#223644` (bordures).

## 3. Typographie

- **Titres (`--font-display`)** : **Plus Jakarta Sans** (`500, 600, 700, 800`), chargée via `next/font`, tracking serré (`-0.025em` à `-0.028em`).
- **Textes & UI (`--font-sans`)** : **Inter** (`400, 500, 600, 700`), `15.5px` courant, `line-height: 1.65`.
- **Eyebrow (`.eyebrow`)** : `0.72rem` (`~11.5px`), gras `700`, majuscules, tracking `0.12em`, couleur `#2E68A6` sur fond clair (`#A9C7E6` sur fond sombre).

## 4. Rayons & élévations (v3.1)

| Token | Valeur | Usage |
| :--- | :--- | :--- |
| `--radius-sm` | `10px` (`0.625rem`) | Miniatures, squelettes compacts |
| `--radius-control` / `--radius-md` | `14px` (`0.875rem`) | Champs de formulaire, alertes, items actifs de sidebar |
| `--radius-card` / `--radius-lg` | `20px` (`1.25rem`) | Cartes, panneaux, tableaux, modales, états vides/erreurs |
| `--radius-pill` / `--btn-radius` | `9999px` | Boutons, badges, onglets, pagination, toast flottant |
| `--shadow-sm` / `--shadow-card` | `0 2px 12px rgba(18, 33, 38, 0.05)` | Élévation discrète au repos |
| `--shadow-md` / `--shadow-card-hover` | `0 14px 40px rgba(18, 33, 38, 0.09)` | Élévation douce au survol |
| `--shadow-primary` | `0 10px 30px rgba(46, 104, 166, 0.22)` | Ombre teintée des CTA primaires |

## 5. Espacements & conteneurs

- Conteneur public principal : `max-w-[1200px]` (`--spacing-container: 75rem`).
- Conteneur espaces privés : `max-w-6xl` (`1152px`) avec marges `px-4 sm:px-6 lg:px-8`.
- Hauteur header privé : `60px` mobile / `68px` desktop (`h-[60px] sm:h-[68px]`).
- Largeur barre latérale privée : `256px` (`w-64`, `w-[74px]` réduite).
- Rythme vertical des sections publiques : `py-20 md:py-24`.
