# COMPONENTS — Catalogue du Design System v1.0.0

Sources : `src/design-system/components/` et démonstration interne `/design-system`.

## 1. Fondamentaux (`primitives.tsx`)
- `Button` (`primary`, `secondary`, `outline`, `ghost`, `danger` ; tailles `sm`, `md`, `lg` ; état `loading`)
- `IconButton` (toujours avec `label` accessible)
- `Badge` (`neutral`, `info`, `success`, `warning`, `error`)
- `Tag`, `Avatar`, `Divider`, `Card`, `Tabs`, `Modal`, `Drawer`
- Feedback : `Toast`, `EmptyState`, `LoadingState`, `Skeleton`, `ErrorState`

## 2. Formulaires (`forms.tsx`)
- `FormField` (label, requis, aide, erreur)
- `Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `FileUploadZone`
- États : Default, Focus, Filled, Disabled, Error.

## 3. Données (`data-display.tsx`)
- `StatCard`, `ProgressBar`, `StatusIndicator`, `DataTable`, `Timeline`, `ActivityFeed`

## 4. Composants juridiques spécialisés (`legal.tsx`)
1. `CaseCard`
2. `CaseStatus`
3. `CaseTimeline`
4. `ClientProfile`
5. `LegalDocument`
6. `DocumentStatus`
7. `AppointmentCard` *(usage espace privé uniquement)*
8. `ConsultationSummary`
9. `TaskItem`
10. `DeadlineIndicator`
11. `CommunicationHistory`
12. `CaseActivity`
13. `DocumentValidation`

## 5. Layouts
- Public : `SiteHeader` + `<main>` + `SiteFooter` (`src/components/layout/`)
- Privé : `ApplicationLayoutShell` (`src/design-system/layouts/application-layout.tsx`)
