# KMA JURIDIQUE — KABILA MUTEKE ARMEL (Avocat)

Plateforme web institutionnelle et portail privé (espaces **Avocat** et **Client**) de **Me KABILA MUTEKE ARMEL**, avocat au **Barreau du Lualaba** (Kolwezi, RDC).

- **Dépôt GitHub** : `https://github.com/kayoyokayoyo/armelle.git`
- **Stack** : Next.js `15.3` (App Router), React `19`, TypeScript `5.8`, Tailwind CSS `v4`, Supabase (Auth, PostgreSQL, Storage), `pnpm`.

---

## 1. Installation locale

```bash
# Cloner le dépôt
git clone https://github.com/kayoyokayoyo/armelle.git
cd armelle

# Installer les dépendances (lockfile strict)
pnpm install --frozen-lockfile

# Copier les variables d'environnement
cp .env.example .env.local
```

Renseigner ensuite les clés Supabase (projet **DEV** uniquement) dans `.env.local`. Ne jamais commiter `.env.local`.

---

## 2. Variables d'environnement

| Variable | Portée | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Client & Serveur | URL canonique du site (sans `/` final) |
| `NEXT_PUBLIC_CLIENT_PORTAL_URL` | Client & Serveur | Lien vers le portail privé (`/connexion`) |
| `NEXT_PUBLIC_PHONE_NUMBER` | Client (optionnel) | Téléphone professionnel confirmé |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Client (optionnel) | WhatsApp professionnel confirmé |
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Serveur | URL du projet Supabase (DEV ou PROD) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Serveur | Clé publique anonyme Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | **Serveur uniquement** | Clé admin Supabase (ne jamais préfixer `NEXT_PUBLIC_`) |
| `CONTACT_RECIPIENT_EMAIL` | Serveur | Destinataire des formulaires |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | Serveur (optionnel) | Envoi d'emails transactionnels |
| `FORMS_WEBHOOK_URL` / `FORMS_WEBHOOK_SECRET` | Serveur (optionnel) | Webhook externe |
| `CRON_SECRET` | Serveur (optionnel) | Secret pour tâches automatisées |

### Séparation des environnements
- **Development** : `.env.local` + projet Supabase **DEV**.
- **Preview** (Vercel) : variables configurées sur la portée *Preview* (projet Supabase **DEV** recommandé, jamais les données PROD).
- **Production** (Vercel) : variables configurées sur la portée *Production* + projet Supabase **PROD**.

---

## 3. Commandes disponibles

| Commande | Rôle |
| :--- | :--- |
| `pnpm dev` | Démarrer le serveur local (`Turbopack`) |
| `pnpm build` | Compiler le build de production (`.next`) |
| `pnpm start` | Lancer le build de production localement |
| `pnpm typecheck` | Vérification TypeScript (`tsc --noEmit`) |
| `pnpm lint` | Analyse ESLint (`eslint src`) |
| `pnpm check` | Lancer `db:check` + `typecheck` + `lint` |
| `pnpm db:check` | Vérifier le nommage et l'ordre des migrations SQL |
| `pnpm db:status` | Lister l'état des migrations (`supabase migration list`) |
| `pnpm db:migrate:dry-run` | Simuler les migrations sans modifier la base |
| `pnpm db:migrate` | Appliquer les migrations en attente (`supabase db push`) |
| `pnpm db:seed:dev` | Données de test **DEV uniquement** |

---

## 4. Système de migrations Supabase

Les migrations SQL versionnées se trouvent dans `supabase/migrations/` et s'exécutent strictement dans l'ordre chronologique :

1. `202612290001_initial_schema.sql` — Schéma initial
2. `202612290002_rls_and_storage.sql` — Politiques RLS et bucket Storage
3. `202612290003_seed_reference_data.sql` — Données de référence
4. `202612290004_grants.sql` — Droits d'accès SQL

### Déploiement 100% automatisé (`scripts/vercel-build.mjs`)
Le script `scripts/vercel-build.mjs` est exécuté automatiquement par Vercel (`buildCommand` dans `vercel.json`) à chaque déploiement :
1. Vérifie l'intégrité et l'ordre de toutes les migrations (`scripts/check-migrations.mjs`).
2. En **Production** (`VERCEL_ENV=production`), applique automatiquement les migrations Supabase si `SUPABASE_DB_URL` (recommandé) **ou** `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF` sont renseignés dans les variables Vercel.
3. Compile l'application avec `next build`.

> En **Preview** / local, les migrations ne sont pas lancées automatiquement afin de protéger les données (définir `RUN_MIGRATIONS=true` pour forcer).

### Récupération / Rollback
- **Application** : Vercel Dashboard → *Deployments* → sélectionner la version précédente saine → *Instant Rollback* / *Promote to Production*.
- **Base de données** : créer une **nouvelle migration corrective** (ne jamais supprimer une migration déjà appliquée en production) ou restaurer la sauvegarde Supabase si nécessaire.

---

## 5. CI/CD & Déploiement Vercel

- **`vercel.json`** : configuration officielle Next.js (`pnpm install --frozen-lockfile`, `pnpm build`, headers de sécurité HTTP, cache `immutable` sur `/images/`).
- **`.github/workflows/ci.yml`** : vérifie automatiquement à chaque `push` / `pull_request` sur `main` :
  1. Installation stricte (`pnpm install --frozen-lockfile`)
  2. Validation des migrations (`pnpm db:check`)
  3. TypeScript (`pnpm typecheck`)
  4. ESLint (`pnpm lint`)
  5. Build de production (`pnpm build`)
- **Pas de double déploiement** : GitHub Actions se concentre sur la validation CI, tandis que l'intégration Git native de Vercel gère les déploiements **Preview** (PR) et **Production** (`main`).

---

## 6. Résolution des erreurs courantes

- **Échec `pnpm install --frozen-lockfile`** : `pnpm-lock.yaml` n'est pas à jour avec `package.json`. Lancer `pnpm install` en local puis commiter le lockfile.
- **Erreurs TypeScript sur `.next/types`** : après suppression/renommage d'une route, supprimer `.next/types` et relancer `pnpm typecheck`.
- **Erreur d'authentification / RLS** : vérifier `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` et les migrations appliquées (`pnpm db:status`).
- **Build Vercel OK mais page 500** : consulter *Vercel Dashboard → Logs* et vérifier que toutes les variables d'environnement *Production* sont définies.
