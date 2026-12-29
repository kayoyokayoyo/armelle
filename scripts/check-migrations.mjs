import fs from "node:fs";
import path from "node:path";

const migrationsDir = path.join(process.cwd(), "supabase", "migrations");

if (!fs.existsSync(migrationsDir)) {
  console.error("Dossier introuvable : supabase/migrations");
  process.exit(1);
}

const files = fs
  .readdirSync(migrationsDir)
  .filter((name) => name.endsWith(".sql"))
  .sort();

if (files.length === 0) {
  console.error("Aucune migration SQL trouvée dans supabase/migrations.");
  process.exit(1);
}

const pattern = /^\d{12}_[a-z0-9_]+\.sql$/;
const seenPrefixes = new Set();
let hasError = false;

console.log(`Vérification de ${files.length} migration(s) Supabase :\n`);

for (const file of files) {
  const fullPath = path.join(migrationsDir, file);
  const content = fs.readFileSync(fullPath, "utf8").trim();
  const prefix = file.split("_")[0];

  if (!pattern.test(file)) {
    console.error(`  [ERREUR] Nom invalide : ${file} (attendu: YYYYMMDDNNNN_nom.sql)`);
    hasError = true;
    continue;
  }

  if (seenPrefixes.has(prefix)) {
    console.error(`  [ERREUR] Préfixe dupliqué : ${prefix} (${file})`);
    hasError = true;
    continue;
  }
  seenPrefixes.add(prefix);

  if (content.length === 0) {
    console.error(`  [ERREUR] Fichier vide : ${file}`);
    hasError = true;
    continue;
  }

  console.log(`  [OK] ${file} (${content.length} octets)`);
}

if (hasError) {
  console.error("\nÉchec de la vérification des migrations.");
  process.exit(1);
}

console.log("\nToutes les migrations sont ordonnées et valides.");
