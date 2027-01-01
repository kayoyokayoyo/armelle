/**
 * KMA Légal — Réinitialisation contrôlée DEV + recréation des comptes.
 *
 * Le script refuse toute exécution destructive sans :
 *   --target=DEV --confirm=RESET_DATA
 *
 * Les noms réels sont lus depuis scripts/reset-seed-config.json (ignoré par Git).
 * Aucun nom fictif n'est généré automatiquement.
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const DEFAULT_LAWYER = {
  email: "kabilaarmel@gmail.com",
  password: "KMAlegal",
  fullName: "Me KABILA MUTEKE ARMEL",
};

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    throw new Error(".env.local introuvable à la racine du projet.");
  }
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const eq = trimmed.indexOf("=");
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

function getArg(name) {
  const prefix = `--${name}=`;
  const arg = process.argv.find((item) => item.startsWith(prefix));
  return arg ? arg.slice(prefix.length) : null;
}

function splitFullName(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) {
    return { firstName: parts[0] || "", lastName: null };
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

function collectValidationIssues(config, usingExampleConfig) {
  const issues = [];

  if (usingExampleConfig) {
    issues.push(
      "Le fichier local scripts/reset-seed-config.json n'existe pas encore (lecture de l'exemple)."
    );
  }

  const lawyerEmail = String(config.lawyer?.email || DEFAULT_LAWYER.email).trim();
  const lawyerName = String(config.lawyer?.fullName || DEFAULT_LAWYER.fullName).trim();
  if (!lawyerEmail || !lawyerName) {
    issues.push("Informations de l'avocat incomplètes (email / fullName).");
  }

  const clients = Array.isArray(config.clients) ? config.clients : [];
  if (clients.length === 0) {
    issues.push("Aucun client défini dans `clients`.");
  }

  const seenEmails = new Set();
  for (const [index, client] of clients.entries()) {
    const email = String(client?.email || "").trim().toLowerCase();
    const fullName = String(client?.fullName || "").trim();
    const label = email || `client #${index + 1}`;

    if (!email) {
      issues.push(`Adresse e-mail manquante pour le ${label}.`);
    } else if (seenEmails.has(email)) {
      issues.push(`Adresse e-mail en doublon : ${email}.`);
    } else {
      seenEmails.add(email);
    }

    if (!fullName) {
      issues.push(`Nom complet manquant pour le client : ${label}.`);
    }
  }

  return issues;
}

if (process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production") {
  throw new Error("Sécurité : script interdit en environnement de production.");
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis dans .env.local.");
}

const target = getArg("target") || process.env.RESET_TARGET;
const confirm = getArg("confirm") || process.env.RESET_CONFIRM;
const dryRun = process.argv.includes("--dry-run") || (!target && !confirm);

if (!dryRun && (target !== "DEV" || confirm !== "RESET_DATA")) {
  throw new Error("Exécution refusée. Utilisez --target=DEV --confirm=RESET_DATA.");
}

const configPath = path.join(process.cwd(), "scripts", "reset-seed-config.json");
const examplePath = path.join(process.cwd(), "scripts", "reset-seed-config.example.json");
const usingExampleConfig = !fs.existsSync(configPath);
const selectedPath = usingExampleConfig ? examplePath : configPath;

if (!fs.existsSync(selectedPath)) {
  throw new Error("Aucun fichier de configuration trouvé (scripts/reset-seed-config.example.json manquant).");
}

const config = JSON.parse(fs.readFileSync(selectedPath, "utf8"));
const lawyer = {
  email: String(config.lawyer?.email || DEFAULT_LAWYER.email).trim(),
  password: String(config.lawyer?.password || DEFAULT_LAWYER.password),
  fullName: String(config.lawyer?.fullName || DEFAULT_LAWYER.fullName).trim(),
};
const clients = Array.isArray(config.clients) ? config.clients : [];

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const dynamicTables = [
  ["notification_deliveries", "id"],
  ["notifications", "id"],
  ["message_attachments", "id"],
  ["messages", "id"],
  ["conversations", "id"],
  ["document_shares", "id"],
  ["document_reviews", "id"],
  ["document_versions", "id"],
  ["documents", "id"],
  ["document_generations", "id"],
  ["document_templates", "id"],
  ["calendar_events", "id"],
  ["consultation_requests", "id"],
  ["tasks", "id"],
  ["case_notes", "id"],
  ["case_events", "id"],
  ["case_parties", "id"],
  ["case_status_history", "id"],
  ["case_stage_history", "id"],
  ["legal_cases", "id"],
  ["client_invitations", "id"],
  ["client_contacts", "id"],
  ["clients", "id"],
  ["audit_logs", "id"],
  ["blog_post_tags", "post_id"],
  ["blog_posts", "id"],
  ["user_roles", "user_id"],
  ["profiles", "id"],
];

const buckets = [
  "case-documents",
  "client-inbox",
  "message-attachments",
  "document-templates",
  "generated-documents",
  "blog-covers",
];

async function ensureUser(email, password, fullName) {
  const { data: listing, error: listError } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (listError) throw listError;
  const existing = listing?.users?.find((user) => user.email?.toLowerCase() === email.toLowerCase());

  if (existing) {
    const { error } = await supabase.auth.admin.updateUserById(existing.id, {
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (error) throw new Error(`Mise à jour du compte ${email} échouée : ${error.message}`);
    return existing.id;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (error || !data.user) {
    throw new Error(`Création du compte ${email} échouée : ${error?.message || "utilisateur vide"}`);
  }
  return data.user.id;
}

async function emptyTables() {
  for (const [table, column] of dynamicTables) {
    const uuidSentinel = "00000000-0000-4000-8000-000000000000";
    const { error } = await supabase.from(table).delete().neq(column, uuidSentinel);
    if (error) throw new Error(`Suppression impossible dans ${table} : ${error.message}`);
    console.log(`- ${table} vidé`);
  }
}

async function emptyStorage() {
  for (const bucket of buckets) {
    if (typeof supabase.storage.emptyBucket === "function") {
      const { error } = await supabase.storage.emptyBucket(bucket);
      if (error && error.message !== "The resource was not found") {
        throw new Error(`Nettoyage du bucket ${bucket} échoué : ${error.message}`);
      }
      console.log(`- bucket ${bucket} vidé`);
    }
  }
}

async function deleteAuthUsers() {
  const { data, error } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  for (const user of data?.users || []) {
    const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id);
    if (deleteError) {
      throw new Error(`Suppression Auth échouée pour ${user.email}: ${deleteError.message}`);
    }
  }
}

async function seed() {
  const lawyerId = await ensureUser(lawyer.email, lawyer.password, lawyer.fullName);

  const { error: lawyerProfileError } = await supabase.from("profiles").upsert({
    id: lawyerId,
    email: lawyer.email,
    full_name: lawyer.fullName,
    professional_title: "Avocat",
    bar_association: "Barreau du Lualaba",
    location_label: "Kolwezi, Lualaba — RDC",
    account_status: "active",
  });
  if (lawyerProfileError) throw lawyerProfileError;

  const { error: lawyerRoleError } = await supabase.from("user_roles").upsert({
    user_id: lawyerId,
    role: "AVOCAT",
    assigned_by: lawyerId,
  });
  if (lawyerRoleError) throw lawyerRoleError;

  const { data: domains } = await supabase.from("legal_domains").select("id, slug").limit(20);
  const { data: caseTypes } = await supabase.from("legal_case_types").select("id, slug").limit(20);
  const domainId = domains?.find((item) => item.slug === "droit-des-affaires")?.id || domains?.[0]?.id || null;
  const typeId = caseTypes?.find((item) => item.slug === "contentieux")?.id || caseTypes?.[0]?.id || null;

  for (let index = 0; index < clients.length; index += 1) {
    const client = clients[index];
    const email = String(client.email).trim();
    const fullName = String(client.fullName).trim();
    const password = String(client.password || "KMAlegal");
    const { firstName, lastName } = splitFullName(fullName);

    const clientId = await ensureUser(email, password, fullName);

    const { error: profileError } = await supabase.from("profiles").upsert({
      id: clientId,
      email,
      full_name: fullName,
      account_status: "active",
    });
    if (profileError) throw profileError;

    const { error: roleError } = await supabase.from("user_roles").upsert({
      user_id: clientId,
      role: "CLIENT",
      assigned_by: lawyerId,
    });
    if (roleError) throw roleError;

    const code = `CLI-${String(index + 1).padStart(3, "0")}`;
    const { data: clientRow, error: clientError } = await supabase
      .from("clients")
      .upsert(
        {
          user_id: clientId,
          client_code: code,
          client_type: "individual",
          display_name: fullName,
          first_name: firstName,
          last_name: lastName,
          email,
          city: "Kolwezi",
          province: "Lualaba",
          portal_status: "active",
          created_by: lawyerId,
        },
        { onConflict: "client_code" }
      )
      .select("id")
      .single();
    if (clientError) throw clientError;

    const reference = `KMA-CHECK-${String(index + 1).padStart(3, "0")}`;
    const { data: caseRow, error: caseError } = await supabase
      .from("legal_cases")
      .upsert(
        {
          reference,
          client_id: clientRow.id,
          domain_id: domainId,
          case_type_id: typeId,
          title: "Vérification du fonctionnement du dossier",
          description:
            "Dossier de démonstration professionnelle destiné à la validation des espaces privé, documentaire et messagerie.",
          client_summary:
            "Ce dossier permet de vérifier les fonctions de suivi, les documents et les échanges sécurisés.",
          jurisdiction: "Kolwezi",
          status: "open",
          priority: "normal",
          is_visible_to_client: true,
          created_by: lawyerId,
        },
        { onConflict: "reference" }
      )
      .select("id")
      .single();
    if (caseError) throw caseError;

    const { error: eventError } = await supabase.from("case_events").insert({
      case_id: caseRow.id,
      title: "Ouverture du dossier de vérification",
      description: "Création enregistrée pour vérifier le parcours de suivi du dossier.",
      is_visible_to_client: true,
      created_by: lawyerId,
    });
    if (eventError) throw eventError;

    const now = new Date();
    const inTwoDays = new Date(now.getTime() + 2 * 86400000);
    const { error: calendarError } = await supabase.from("calendar_events").insert({
      case_id: caseRow.id,
      client_id: clientRow.id,
      event_type: "consultation",
      status: "confirmed",
      title: "Entretien de vérification",
      mode: "in_person",
      location: "Kolwezi",
      starts_at: inTwoDays.toISOString(),
      ends_at: new Date(inTwoDays.getTime() + 3600000).toISOString(),
      is_visible_to_client: true,
      created_by: lawyerId,
    });
    if (calendarError) throw calendarError;

    const { data: conversation, error: conversationError } = await supabase
      .from("conversations")
      .insert({
        client_id: clientRow.id,
        case_id: caseRow.id,
        subject: "Vérification de la messagerie",
        created_by: lawyerId,
      })
      .select("id")
      .single();
    if (conversationError) throw conversationError;

    if (conversation) {
      const { error: messagesError } = await supabase.from("messages").insert([
        {
          conversation_id: conversation.id,
          sender_id: lawyerId,
          sender_role: "AVOCAT",
          body: "Bonjour, ce dossier permet de vérifier le fonctionnement de la messagerie sécurisée.",
          delivery_status: "delivered",
        },
        {
          conversation_id: conversation.id,
          sender_id: clientId,
          sender_role: "CLIENT",
          body: "Accusé de réception pour la vérification du fonctionnement.",
          delivery_status: "delivered",
        },
      ]);
      if (messagesError) throw messagesError;
    }

    console.log(`- client recréé : ${fullName} <${email}>`);
  }
}

function printSummary(issues) {
  console.log("KMA Légal — Reset & Seed DEV");
  console.log(`Configuration : ${path.relative(process.cwd(), selectedPath)}`);
  console.log(`Avocat        : ${lawyer.fullName} <${lawyer.email}>`);
  console.log(`Clients       : ${clients.length}`);
  for (const client of clients) {
    const email = String(client?.email || "(email manquant)").trim();
    const fullName = String(client?.fullName || "").trim();
    console.log(`  - ${fullName ? "[OK]" : "[MANQUANT]"} ${email}${fullName ? ` — ${fullName}` : " — fullName requis"}`);
  }
  console.log(`Tables ciblées : ${dynamicTables.length} | Buckets : ${buckets.length}`);

  if (issues.length > 0) {
    console.log("\nPoints à corriger avant exécution :");
    for (const issue of issues) {
      console.log(`  - ${issue}`);
    }
    if (usingExampleConfig) {
      console.log("\nCommande rapide (PowerShell) :");
      console.log("  Copy-Item scripts/reset-seed-config.example.json scripts/reset-seed-config.json");
      console.log("  Puis renseignez les vrais noms complets (`fullName`) dans scripts/reset-seed-config.json.");
    }
  }
}

async function main() {
  const issues = collectValidationIssues(config, usingExampleConfig);
  printSummary(issues);

  if (dryRun) {
    console.log("\nMODE APERÇU — aucune modification n'a été effectuée.");
    if (issues.length === 0) {
      console.log("Configuration valide. Pour exécuter réellement : pnpm db:reset-seed:dev");
    } else {
      console.log("Corrigez les points ci-dessus avant de lancer : pnpm db:reset-seed:dev");
    }
    return;
  }

  if (issues.length > 0) {
    throw new Error("Configuration incomplète. Corrigez les points ci-dessus avant de relancer.");
  }

  await emptyStorage();
  await emptyTables();
  await deleteAuthUsers();
  await seed();

  console.log("\n✅ Réinitialisation DEV terminée.");
  console.log(`Avocat : ${lawyer.email} / ${lawyer.password}`);
  console.log("Clients : mot de passe individuel du fichier ou KMAlegal.");
}

main().catch((error) => {
  console.error("\n❌ Échec :", error.message);
  process.exit(1);
});
