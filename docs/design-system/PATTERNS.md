# PATTERNS — KMA Légal Design System (v3.0)

Architecture visuelle inspirée d'une mise en page éditoriale claire, moderne et immédiatement compréhensible.

## 1. Rythme de la page d'accueil (`/`)

1. **Header fin blanc** (`72px`) avec navigation centrée et CTA primaire à droite.
2. **Hero photographique pleine largeur** : alignement gauche, scrim horizontal `#122126`, titre bold blanc, courte description, bouton `btn-primary` + `btn-ghost-light`, flèche circulaire de défilement en bas au centre.
3. **Bande blanche — 2 piliers centrés** : icônes carrées douces (`bg-action-100 text-action-500`), titres courts, descriptions de 2 lignes.
4. **Bande blanche — Zig-zag éditorial (3 lignes alternées)** : alternance texte/photo (`16:10`, `rounded-xl`), eyebrow bleu en capitales, titre, paragraphe concis, bouton `btn-primary`.
5. **Bande blanche — Vitrine institutionnelle centrée** : visuel large `16:9` (`rounded-2xl`) avec légende discrète superposée en bas.
6. **Bande gris glacé (`#F4F7FA`) — Grille de cartes blanches (Domaines)** : 3 colonnes desktop / 2 tablette / 1 mobile, cartes blanches centrées avec icône, titre, résumé, lien `"En savoir plus →"`.
7. **Bande blanche — Carte déontologique** : citation sobre affirmant le secret professionnel et l'absence de témoignages fictifs.
8. **Bande blanche — Grille d'actualités (3 colonnes)** : vignette `16:10`, titre, résumé 2 lignes, lien `"Lire l'article →"`.
9. **Bandeau doux centré (`#ECF1F6`) — Suivi de demande** : titre, description, champ de référence + bouton `btn-primary` en ligne.
10. **Footer ardoise sombre (`#122126`)** : logo blanc + 3 colonnes (`Navigation`, `Domaines`, `Contact`) + barre légale.

## 2. Pages intérieures publiques

- En-tête sobre (`PageHero` ou hero sombre compact avec eyebrow `#A9C7E6`).
- Contenu posé dans des cartes blanches nettes (`rounded-2xl border border-border-subtle bg-white`).
- Bandeau final `CtaBanner` doux (`#ECF1F6`) ou lien direct vers `/consultation` et `/contact`.

## 3. Règle de sobriété

- Pas de boîtes imbriquées excessives (maximum 2 niveaux de surface).
- Pas d'effets lumineux néon ni de dégradés de texte.
- Pas de noms de personnes sur l'interface publique.
