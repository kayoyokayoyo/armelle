/**
 * KMA JURIDIQUE — Script de seed DEV (données de test UNIQUEMENT).
 * ⚠️ NE JAMAIS exécuter sur l'environnement PROD.
 * Usage : node scripts/seed-dev.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) throw new Error(".env.local introuvable.");
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis.");
}

const sb = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const LAWYER_EMAIL = "kabilaarmel@gmail.com";
const LAWYER_PASS = "KmaAvocat!2026";
const CLIENT_EMAIL = "client.test@kma-juridique.dev";
const CLIENT_PASS = "ClientTest!2026";

async function ensureUser(email, password, fullName) {
  const { data: list } = await sb.auth.admin.listUsers();
  const existing = list?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (existing) return existing.id;

  const { data, error } = await sb.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (error || !data.user) throw new Error(`Création user ${email} échouée: ${error?.message}`);
  return data.user.id;
}

async function main() {
  console.log("1. Vérification du schéma...");
  const { data: domains, error: domErr } = await sb.from("legal_domains").select("id, slug, name");
  if (domErr) {
    throw new Error(
      `Les tables ne sont pas encore créées (${domErr.message}). Exécutez d'abord supabase/ALL_MIGRATIONS_DEV.sql dans Supabase SQL Editor.`
    );
  }

  console.log("2. Création des comptes DEV (AVOCAT & CLIENT test)...");
  const lawyerId = await ensureUser(LAWYER_EMAIL, LAWYER_PASS, "Me KABILA MUTEKE ARMEL");
  const clientUserId = await ensureUser(CLIENT_EMAIL, CLIENT_PASS, "Jean-Luc Mwamba (Test)");

  await sb.from("profiles").upsert([
    {
      id: lawyerId,
      email: LAWYER_EMAIL,
      full_name: "Me KABILA MUTEKE ARMEL",
      professional_title: "Avocat",
      bar_association: "Barreau du Lualaba",
      location_label: "Kolwezi, Lualaba — RDC",
      account_status: "active",
    },
    {
      id: clientUserId,
      email: CLIENT_EMAIL,
      full_name: "Jean-Luc Mwamba (Test)",
      phone: "+243000000001",
      account_status: "active",
    },
  ]);

  await sb.from("user_roles").upsert([
    { user_id: lawyerId, role: "AVOCAT", assigned_by: lawyerId },
    { user_id: clientUserId, role: "CLIENT", assigned_by: lawyerId },
  ]);

  console.log("3. Insertion des clients de test...");
  const { data: client1 } = await sb
    .from("clients")
    .upsert(
      {
        user_id: clientUserId,
        client_code: "CLI-TEST-001",
        client_type: "individual",
        display_name: "Jean-Luc Mwamba (Test)",
        first_name: "Jean-Luc",
        last_name: "Mwamba",
        email: CLIENT_EMAIL,
        phone: "+243000000001",
        city: "Kolwezi",
        province: "Lualaba",
        portal_status: "active",
        internal_notes: "Compte fictif réservé aux tests DEV.",
        created_by: lawyerId,
      },
      { onConflict: "client_code" }
    )
    .select("id")
    .single();

  const { data: client2 } = await sb
    .from("clients")
    .upsert(
      {
        client_code: "CLI-TEST-002",
        client_type: "company",
        display_name: "Lualaba Services SARL (Test)",
        company_name: "Lualaba Services SARL",
        email: "direction@lualaba-test.example",
        city: "Kolwezi",
        province: "Lualaba",
        internal_notes: "Client personne morale sans compte portail (test).",
        created_by: lawyerId,
      },
      { onConflict: "client_code" }
    )
    .select("id")
    .single();

  const domainAffaires = domains.find((d) => d.slug === "droit-des-affaires")?.id ?? null;
  const domainTravail = domains.find((d) => d.slug === "droit-du-travail")?.id ?? null;
  const { data: caseTypes } = await sb.from("legal_case_types").select("id, slug");
  const typeContentieux = caseTypes?.find((t) => t.slug === "contentieux")?.id ?? null;
  const typeRedaction = caseTypes?.find((t) => t.slug === "redaction-juridique")?.id ?? null;

  console.log("4. Insertion des dossiers de test...");
  const { data: case1 } = await sb
    .from("legal_cases")
    .upsert(
      {
        reference: "KMA-DEV-001",
        client_id: client1.id,
        domain_id: domainTravail,
        case_type_id: typeContentieux,
        title: "Litige contrat de travail — Mwamba (Test)",
        description: "Dossier de démonstration DEV (non réel).",
        client_summary: "Étude des pièces en cours avant la prochaine audience.",
        jurisdiction: "Tribunal du Travail de Kolwezi",
        status: "in_progress",
        priority: "high",
        is_visible_to_client: true,
        created_by: lawyerId,
      },
      { onConflict: "reference" }
    )
    .select("id")
    .single();

  await sb.from("legal_cases").upsert(
    {
      reference: "KMA-DEV-002",
      client_id: client2.id,
      domain_id: domainAffaires,
      case_type_id: typeRedaction,
      title: "Revue de contrat commercial (Test)",
      description: "Dossier de démonstration DEV (personne morale).",
      status: "open",
      priority: "normal",
      is_visible_to_client: false,
      created_by: lawyerId,
    },
    { onConflict: "reference" }
  );

  await sb.from("case_events").insert([
    {
      case_id: case1.id,
      title: "Réception du dossier initial",
      description: "Premier examen effectué et pièces inventoriées.",
      is_visible_to_client: true,
      created_by: lawyerId,
    },
  ]);

  await sb.from("case_notes").insert([
    {
      case_id: case1.id,
      title: "Note stratégique interne",
      content: "Note strictement confidentielle — invisible côté client (test RLS).",
      is_internal: true,
      created_by: lawyerId,
    },
  ]);

  console.log("5. Tâche, consultation, rendez-vous & messagerie de test...");
  await sb.from("tasks").insert([
    {
      case_id: case1.id,
      title: "Finaliser les conclusions (Test)",
      priority: "high",
      status: "todo",
      due_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      is_legal_deadline: true,
      deadline_validated_by: lawyerId,
      deadline_validated_at: new Date().toISOString(),
      created_by: lawyerId,
    },
  ]);

  await sb.from("consultation_requests").upsert(
    {
      reference_id: "CST-DEV-001",
      client_id: client1.id,
      submitted_by: clientUserId,
      requester_name: "Jean-Luc Mwamba (Test)",
      requester_email: CLIENT_EMAIL,
      domain_label: "Droit du travail",
      request_type: "Analyse d'une situation juridique",
      situation_summary: "Demande fictive de test pour vérifier le workflow d'examen préalable.",
      preferred_mode: "in_person",
      status: "new",
      source: "client_portal",
    },
    { onConflict: "reference_id" }
  );

  await sb.from("calendar_events").insert([
    {
      case_id: case1.id,
      client_id: client1.id,
      event_type: "consultation",
      status: "confirmed",
      title: "Entretien de suivi — Dossier KMA-DEV-001 (Test)",
      mode: "in_person",
      location: "Kolwezi",
      starts_at: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      ends_at: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 3600000).toISOString(),
      is_visible_to_client: true,
      created_by: lawyerId,
    },
  ]);

  const { data: conv } = await sb
    .from("conversations")
    .insert({
      client_id: client1.id,
      case_id: case1.id,
      subject: "Suivi du dossier KMA-DEV-001 (Test)",
      created_by: clientUserId,
    })
    .select("id")
    .single();

  if (conv) {
    await sb.from("messages").insert([
      {
        conversation_id: conv.id,
        sender_id: clientUserId,
        sender_role: "CLIENT",
        body: "Bonjour Maître, voici un message de test pour vérifier la messagerie sécurisée.",
        delivery_status: "delivered",
      },
      {
        conversation_id: conv.id,
        sender_id: null,
        sender_role: "AVOCAT",
        body: "Accusé de réception automatique : votre message a bien été enregistré sur la messagerie sécurisée de Me KABILA MUTEKE ARMEL.",
        is_auto_ack: true,
        delivery_status: "delivered",
      },
    ]);
  }

  console.log("\n✅ Seed DEV terminé avec succès !");
  console.log(`   Compte AVOCAT : ${LAWYER_EMAIL} / ${LAWYER_PASS}`);
  console.log(`   Compte CLIENT : ${CLIENT_EMAIL} / ${CLIENT_PASS}`);
}

main().catch((err) => {
  console.error("❌ Erreur seed DEV:", err.message);
  process.exit(1);
});
