# Architecture Technique & Base de Données — Espaces Privés KMA JURIDIQUE

## 1. Principe général
- Monolithe modulaire Next.js 15 (App Router) + Supabase (PostgreSQL, Auth, Storage).
- Site public existant et Design System intégralement préservés.
- **Docker interdit** : toutes les migrations s'appliquent sur des projets Supabase distants indépendants (**DEV** puis **PROD**).

## 2. Diagramme relationnel simplifié

```mermaid
erDiagram
  profiles ||--|| user_roles : has
  profiles ||--o| clients : owns
  clients ||--o{ client_invitations : receives
  clients ||--o{ legal_cases : has
  legal_domains ||--o{ legal_cases : classifies
  legal_case_types ||--o{ legal_cases : types
  workflow_templates ||--o{ workflow_steps : defines
  legal_cases ||--o{ case_parties : involves
  legal_cases ||--o{ case_events : records
  legal_cases ||--o{ case_notes : has_internal
  legal_cases ||--o{ tasks : tracks
  clients ||--o{ conversations : participates
  conversations ||--o{ messages : contains
  clients ||--o{ consultation_requests : submits
  clients ||--o{ calendar_events : attends
  blog_categories ||--o{ blog_posts : groups
```

## 3. Migrations versionnées
1. [202612290001_initial_schema.sql](../../supabase/migrations/202612290001_initial_schema.sql) — 33 tables, enums, clés étrangères, index et triggers `updated_at`.
2. [202612290002_rls_and_storage.sql](../../supabase/migrations/202612290002_rls_and_storage.sql) — Fonctions helper `SECURITY DEFINER`, activation RLS sur toutes les tables, politiques strictes AVOCAT / CLIENT, 5 buckets privés Storage.
3. [202612290003_seed_reference_data.sql](../../supabase/migrations/202612290003_seed_reference_data.sql) — Domaines, types de prestations, workflows par défaut, catégories blog et paramètres système (zéro donnée fictive).
4. [202701010002_remove_documents_module.sql](../../supabase/migrations/202701010002_remove_documents_module.sql) — Suppression complète du module Documents & Modèles (tables `documents`, `document_versions`, `document_reviews`, `document_shares`, `document_templates`, `document_generations`, enums, buckets Storage associés et politique `document_policy`).

## 4. Déploiement DEV / PROD (sans Docker)

```powershell
# 1. Authentification CLI
supabase login

# 2. Lier et pousser sur DEV
supabase link --project-ref <DEV_PROJECT_REF>
supabase db push

# 3. Après validation sur DEV, lier et pousser sur PROD
supabase link --project-ref <PROD_PROJECT_REF>
supabase db push
```

## 5. Création sécurisée du compte unique AVOCAT
1. Dans Supabase Auth (Dashboard → Users → Add user), créer le compte de **Me KABILA MUTEKE ARMEL** (`kabilaarmel@gmail.com`) avec un mot de passe fort.
2. Exécuter dans le SQL Editor :
```sql
INSERT INTO public.profiles (id, email, full_name, professional_title, bar_association, location_label, account_status)
SELECT id, email, 'Me KABILA MUTEKE ARMEL', 'Avocat', 'Barreau du Lualaba', 'Kolwezi, Lualaba — RDC', 'active'
FROM auth.users WHERE email = 'kabilaarmel@gmail.com'
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'AVOCAT' FROM auth.users WHERE email = 'kabilaarmel@gmail.com'
ON CONFLICT (user_id) DO NOTHING;
```

## 6. Sauvegarde & Restauration
- Activer les sauvegardes quotidiennes automatiques dans **Supabase Dashboard → Database → Backups** (PROD).
- Avant toute migration majeure : exporter un dump distant (`supabase db dump --linked -f backup-YYYYMMDD.sql`) et conserver une copie chiffrée hors dépôt.
