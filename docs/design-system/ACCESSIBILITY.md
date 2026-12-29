# ACCESSIBILITY — Standards WCAG 2.2 AA

- **Contrastes** : texte principal `#0B1424` sur `#FBFAF7` et `#F6F3EC` (très supérieur à 4.5:1) ; texte secondaire `#46433C` / `#5F5B53` ; doré lisible `#8F703A` pour les textes sur fond clair.
- **Navigation clavier** : lien d'évitement « Aller au contenu principal », focus visible (`outline: 2px solid #a6854c`), ordre logique de tabulation.
- **Formulaires** : `<label htmlFor>` explicites, `aria-invalid` sur erreur, messages compréhensibles, champs requis signalés.
- **Sémantique** : hiérarchie `h1` unique par page → `h2` → `h3`, landmarks `<header>`, `<nav>`, `<main>`, `<footer>`, rôles `dialog`, `tablist`, `alert`, `status`.
- **Mouvement réduit** : support global `@media (prefers-reduced-motion: reduce)` dans `src/app/globals.css` et `useReducedMotion()` dans `Reveal`.
