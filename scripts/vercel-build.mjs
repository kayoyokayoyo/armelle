import { spawnSync } from "node:child_process";

const isProd =
  process.env.VERCEL_ENV === "production" ||
  process.env.NODE_ENV === "production";

function run(command, args, label) {
  console.log(`\n==> ${label}`);
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: process.env,
  });
  if (result.status !== 0) {
    console.error(`\n[ERREUR] Échec de l'étape : ${label}`);
    process.exit(result.status ?? 1);
  }
}

// 1. Vérification systématique des migrations SQL (nommage, ordre, unicité)
run("node", ["scripts/check-migrations.mjs"], "Vérification des migrations SQL");

// 2. Application automatique des migrations Supabase en Production
//    Uniquement si les credentials sont configurés dans Vercel (évite d'échouer en local/preview)
const dbUrl = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
const accessToken = process.env.SUPABASE_ACCESS_TOKEN;
const projectRef = process.env.SUPABASE_PROJECT_REF;
const shouldAutoMigrate =
  process.env.VERCEL_ENV === "production" ||
  process.env.RUN_MIGRATIONS === "true";

if (shouldAutoMigrate) {
  if (dbUrl) {
    run(
      "npx",
      ["--yes", "supabase", "db", "push", "--db-url", dbUrl, "--include-all", "--yes"],
      "Application automatique des migrations Supabase (db-url)"
    );
  } else if (accessToken && projectRef) {
    run(
      "npx",
      ["--yes", "supabase", "link", "--project-ref", projectRef],
      "Liaison au projet Supabase"
    );
    run(
      "npx",
      ["--yes", "supabase", "db", "push", "--include-all", "--yes"],
      "Application automatique des migrations Supabase"
    );
  } else {
    console.log(
      "\n[INFO] Variables SUPABASE_DB_URL (ou SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF) absentes : migrations automatiques ignorées."
    );
  }
} else {
  console.log(
    `\n[INFO] Environnement '${process.env.VERCEL_ENV || (isProd ? "build-local" : "dev")}' : migrations automatiques réservées à la Production (définir RUN_MIGRATIONS=true pour forcer).`
  );
}

// 3. Versionnement automatique du Service Worker (invalidation garantie du cache PWA)
run("node", ["scripts/stamp-sw.mjs"], "Versionnement automatique du Service Worker");

// 4. Build Next.js de production
run("npx", ["next", "build"], "Compilation Next.js de production");
