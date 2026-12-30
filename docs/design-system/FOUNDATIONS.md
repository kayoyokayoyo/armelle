# FOUNDATIONS — KMA Légal Design System (v3.0)

Source de vérité unique synchronisée entre `src/app/globals.css` et `src/design-system/tokens/`.

## 1. Palette de couleurs

### Surfaces & fonds
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-background` | `#FFFFFF` | Fond principal des pages et cartes |
| `--color-surface` | `#F4F7FA` | Bandes d'alternance, grilles de domaines, fond des espaces privés |
| `--color-surface-tint` | `#ECF1F6` | Bandeaux CTA centrés et encart de suivi |
| `--color-navy-950` | `#122126` | Footer, barre latérale privée, scrim photographique du hero |

### Action principale (bleu institutionnel)
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-action-500` | `#2E68A6` | Boutons primaires, liens, icônes actives, eyebrow clair |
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

### Couleurs statutaires
| Statut | Texte | Fond | Bordure |
| :--- | :--- | :--- | :--- |
| Succès | `#0F7652` | `#ECFDF5` | `#A7F3D0` |
| Avertissement | `#9A5B13` | `#FEF7EA` | `#F5D6A3` |
| Erreur | `#B42318` | `#FEF0F0` | `#F4C7C3` |
| Information | `#2E68A6` | `#EDF4FB` | `#C7DDF2` |

## 2. Typographie

- **Titres (`--font-display`)** : **Plus Jakarta Sans** (`500, 600, 700, 800`), tracking serré (`-0.025em` à `-0.028em`).
- **Textes & UI (`--font-sans`)** : **Inter** (`400, 500, 600, 700`), `15.5px` courant, `line-height: 1.65`.
- **Eyebrow (`.eyebrow`)** : `0.72rem` (`~11.5px`), gras `700`, majuscules, tracking `0.12em`, couleur `#2E68A6` sur fond clair (`#A9C7E6` sur fond sombre).

## 3. Rayons & élévations

| Token | Valeur | Usage |
| :--- | :--- | :--- |
| `--radius-control` | `6px` (`0.375rem`) | Boutons, champs texte |
| `--radius-card` | `12px` (`0.75rem`) | Cartes domaines, articles, modales |
| `--radius-panel` | `16px` (`1rem`) | Bandeaux CTA, vitrines médias |
| `--shadow-card` | `0 2px 12px rgba(18, 33, 38, 0.04)` | Élévation discrète au repos |
| `--shadow-card-hover` | `0 14px 32px rgba(18, 33, 38, 0.08)` | Élévation douce au survol |

## 4. Espacements & conteneur

- Conteneur public principal : `max-w-[1140px]` avec marges `px-5 md:px-8 lg:px-6`.
- Conteneur lecture / vitrine centrée : `max-w-[920px]` à `max-w-[960px]`.
- Rythme vertical des sections : `py-20 md:py-24` (compact et respirant).
- Hauteur header public : `72px` (`h-[72px]`).
