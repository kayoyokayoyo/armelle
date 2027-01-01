import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const swPath = path.join(root, "public", "sw.js");
const trackedAssets = [
  "public/manifest.webmanifest",
  "public/icons/icon-192x192.png",
  "public/icons/icon-512x512.png",
  "public/icons/apple-touch-icon.png",
];

if (!existsSync(swPath)) {
  console.warn("[stamp-sw] public/sw.js introuvable, étape ignorée.");
  process.exit(0);
}

const swContent = readFileSync(swPath, "utf8");
const cacheNamePattern = /const CACHE_NAME = "kma-legal-static-[^"]+";/;

if (!cacheNamePattern.test(swContent)) {
  console.error("[stamp-sw] Constante CACHE_NAME introuvable dans public/sw.js.");
  process.exit(1);
}

const normalizedSw = swContent.replace(
  cacheNamePattern,
  'const CACHE_NAME = "kma-legal-static-__VERSION__";'
);

const hash = createHash("sha256");
hash.update(normalizedSw);

for (const relativePath of trackedAssets) {
  const fullPath = path.join(root, relativePath);
  if (existsSync(fullPath)) {
    hash.update(relativePath);
    hash.update(readFileSync(fullPath));
  }
}

const version = hash.digest("hex").slice(0, 10);
const nextSwContent = swContent.replace(
  cacheNamePattern,
  `const CACHE_NAME = "kma-legal-static-${version}";`
);

if (nextSwContent !== swContent) {
  writeFileSync(swPath, nextSwContent, "utf8");
  console.log(`[stamp-sw] CACHE_NAME mis à jour : kma-legal-static-${version}`);
} else {
  console.log(`[stamp-sw] CACHE_NAME déjà à jour : kma-legal-static-${version}`);
}
