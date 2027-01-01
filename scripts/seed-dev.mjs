/**
 * KMA Légal — Enrichissement propre de la base DEV avec des données réalistes.
 * Utilise les comptes définis dans scripts/reset-seed-config.json
 * (sans créer de compte fictif ni de libellé « Test »).
 *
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

if (process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production") {
  throw new Error("Sécurité : script interdit en environnement de production.");
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis dans .env.local.");
}

const configPath = path.join(process.cwd(), "scripts", "reset-seed-config.json");
const fallbackConfigPath = path.join(process.cwd(), "scripts", "reset-seed-config.example.json");
const selectedConfigPath = fs.existsSync(configPath) ? configPath : fallbackConfigPath;
const config = JSON.parse(fs.readFileSync(selectedConfigPath, "utf8"));

const sb = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const LAWYER_EMAIL = String(config.lawyer?.email || "kabilaarmel@gmail.com").trim();
const LAWYER_NAME = String(config.lawyer?.fullName || "Me KABILA MUTEKE ARMEL").trim();
const LAWYER_PASS = String(config.lawyer?.password || "KMAlegal");

function daysFromNow(days, hour = 10) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
}

function splitFullName(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { firstName: parts[0] || "", lastName: null };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

function must(result, label) {
  if (result.error) {
    throw new Error(`${label} : ${result.error.message}`);
  }
  return result.data;
}

async function ensureUser(email, password, fullName) {
  const { data: list, error } = await sb.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  const existing = list?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (existing) return existing.id;

  const { data, error: createError } = await sb.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (createError || !data.user) {
    throw new Error(`Création user ${email} échouée : ${createError?.message}`);
  }
  return data.user.id;
}

async function ensureCaseEvent(caseId, lawyerId, event) {
  const { data: existing } = await sb
    .from("case_events")
    .select("id")
    .eq("case_id", caseId)
    .eq("title", event.title)
    .maybeSingle();
  if (existing) return existing.id;

  const inserted = must(
    await sb
      .from("case_events")
      .insert({
        case_id: caseId,
        title: event.title,
        description: event.description,
        is_visible_to_client: event.visible,
        created_by: lawyerId,
      })
      .select("id")
      .single(),
    `case_events (${event.title})`
  );
  return inserted.id;
}

async function ensureCaseNote(caseId, lawyerId, note) {
  const { data: existing } = await sb
    .from("case_notes")
    .select("id")
    .eq("case_id", caseId)
    .eq("title", note.title)
    .maybeSingle();
  if (existing) return existing.id;

  const inserted = must(
    await sb
      .from("case_notes")
      .insert({
        case_id: caseId,
        title: note.title,
        content: note.content,
        is_internal: true,
        created_by: lawyerId,
      })
      .select("id")
      .single(),
    `case_notes (${note.title})`
  );
  return inserted.id;
}

async function ensureTask(caseId, lawyerId, task) {
  const { data: existing } = await sb
    .from("tasks")
    .select("id")
    .eq("case_id", caseId)
    .eq("title", task.title)
    .maybeSingle();
  if (existing) return existing.id;

  const inserted = must(
    await sb
      .from("tasks")
      .insert({
        case_id: caseId,
        title: task.title,
        priority: task.priority,
        status: task.status,
        due_at: task.dueAt,
        is_legal_deadline: Boolean(task.isLegalDeadline),
        deadline_validated_by: task.isLegalDeadline ? lawyerId : null,
        deadline_validated_at: task.isLegalDeadline ? new Date().toISOString() : null,
        created_by: lawyerId,
      })
      .select("id")
      .single(),
    `tasks (${task.title})`
  );
  return inserted.id;
}

async function ensureCalendarEvent(caseId, clientId, lawyerId, evt) {
  const { data: existing } = await sb
    .from("calendar_events")
    .select("id")
    .eq("case_id", caseId)
    .eq("title", evt.title)
    .maybeSingle();
  if (existing) return existing.id;

  const inserted = must(
    await sb
      .from("calendar_events")
      .insert({
        case_id: caseId,
        client_id: clientId,
        event_type: evt.type,
        status: evt.status,
        title: evt.title,
        mode: evt.mode,
        location: evt.location,
        starts_at: evt.startsAt,
        ends_at: evt.endsAt,
        is_visible_to_client: true,
        created_by: lawyerId,
      })
      .select("id")
      .single(),
    `calendar_events (${evt.title})`
  );
  return inserted.id;
}

async function ensureConversationWithMessages(clientId, caseId, clientUserId, lawyerId, subject, messages) {
  const { data: existing } = await sb
    .from("conversations")
    .select("id")
    .eq("case_id", caseId)
    .eq("subject", subject)
    .maybeSingle();

  let conversationId = existing?.id;
  if (!conversationId) {
    const conv = must(
      await sb
        .from("conversations")
        .insert({
          client_id: clientId,
          case_id: caseId,
          subject,
          created_by: lawyerId,
        })
        .select("id")
        .single(),
      `conversations (${subject})`
    );
    conversationId = conv.id;

    must(
      await sb.from("messages").insert(
        messages.map((msg) => ({
          conversation_id: conversationId,
          sender_id: msg.role === "AVOCAT" ? lawyerId : clientUserId,
          sender_role: msg.role,
          body: msg.body,
          delivery_status: "delivered",
        }))
      ),
      `messages (${subject})`
    );
  }
  return conversationId;
}

async function main() {
  console.log("1. Vérification du schéma et des référentiels...");
  const domains = must(
    await sb.from("legal_domains").select("id, slug, name"),
    "lecture legal_domains"
  );
  const caseTypes = must(
    await sb.from("legal_case_types").select("id, slug"),
    "lecture legal_case_types"
  );

  const domainId = (slug) => domains.find((d) => d.slug === slug)?.id ?? domains[0]?.id ?? null;
  const typeId = (slug) => caseTypes.find((t) => t.slug === slug)?.id ?? caseTypes[0]?.id ?? null;

  console.log("2. Vérification des comptes existants...");
  const lawyerId = await ensureUser(LAWYER_EMAIL, LAWYER_PASS, LAWYER_NAME);
  must(
    await sb.from("profiles").upsert({
      id: lawyerId,
      email: LAWYER_EMAIL,
      full_name: LAWYER_NAME,
      professional_title: "Avocat",
      bar_association: "Barreau du Lualaba",
      location_label: "Kolwezi, Lualaba — RDC",
      account_status: "active",
    }),
    "upsert profil avocat"
  );
  must(
    await sb.from("user_roles").upsert({
      user_id: lawyerId,
      role: "AVOCAT",
      assigned_by: lawyerId,
    }),
    "upsert rôle avocat"
  );

  const configClients = Array.isArray(config.clients) ? config.clients : [];
  if (configClients.length === 0) {
    throw new Error("Aucun client trouvé dans scripts/reset-seed-config.json.");
  }

  const clientRecords = [];
  for (let i = 0; i < configClients.length; i += 1) {
    const c = configClients[i];
    const email = String(c.email).trim();
    const fullName = String(c.fullName).trim();
    const password = String(c.password || "KMAlegal");
    if (!email || !fullName) {
      throw new Error(`Configuration client invalide à l'index ${i}.`);
    }

    const userId = await ensureUser(email, password, fullName);
    const { firstName, lastName } = splitFullName(fullName);

    must(
      await sb.from("profiles").upsert({
        id: userId,
        email,
        full_name: fullName,
        account_status: "active",
      }),
      `upsert profil ${email}`
    );
    must(
      await sb.from("user_roles").upsert({
        user_id: userId,
        role: "CLIENT",
        assigned_by: lawyerId,
      }),
      `upsert rôle ${email}`
    );

    const isCompany = fullName.toLowerCase().includes("market");
    const clientCode = `CLI-${String(i + 1).padStart(3, "0")}`;
    const clientRow = must(
      await sb
        .from("clients")
        .upsert(
          {
            user_id: userId,
            client_code: clientCode,
            client_type: isCompany ? "company" : "individual",
            display_name: fullName,
            first_name: isCompany ? null : firstName,
            last_name: isCompany ? null : lastName,
            company_name: isCompany ? fullName : null,
            email,
            city: "Kolwezi",
            province: "Lualaba",
            portal_status: "active",
            created_by: lawyerId,
          },
          { onConflict: "client_code" }
        )
        .select("id, display_name, email")
        .single(),
      `upsert client ${email}`
    );

    clientRecords.push({ ...clientRow, userId });
    console.log(`   - Client prêt : ${clientRow.display_name} <${clientRow.email}>`);
  }

  console.log("3. Création des dossiers, événements, notes, tâches et rendez-vous...");
  const [c1, c2 = c1] = clientRecords;

  const case1 = must(
    await sb
      .from("legal_cases")
      .upsert(
        {
          reference: "KMA-2026-001",
          client_id: c1.id,
          domain_id: domainId("droit-du-travail"),
          case_type_id: typeId("contentieux"),
          title: `Contestation de rupture de contrat — ${c1.display_name}`,
          description:
            "Accompagnement devant le Tribunal du Travail de Kolwezi concernant le calcul des indemnités de préavis, de congés payés et de licenciement.",
          client_summary:
            "Analyse des pièces contractuelles et des bulletins de paie terminée. Préparation du mémoire en demande en cours.",
          jurisdiction: "Tribunal du Travail de Kolwezi",
          status: "in_progress",
          priority: "high",
          is_visible_to_client: true,
          created_by: lawyerId,
        },
        { onConflict: "reference" }
      )
      .select("id, reference")
      .single(),
    "upsert dossier KMA-2026-001"
  );

  const case2 = must(
    await sb
      .from("legal_cases")
      .upsert(
        {
          reference: "KMA-2026-002",
          client_id: c1.id,
          domain_id: domainId("droit-civil"),
          case_type_id: typeId("conseil"),
          title: `Régularisation d'un bail commercial — ${c1.display_name}`,
          description:
            "Vérification de la validité du bail, des clauses de renouvellement et de la conformité foncière auprès des services compétents à Kolwezi.",
          client_summary:
            "Dossier ouvert. En attente de la copie légalisée du certificat d'enregistrement pour finaliser la note juridique.",
          jurisdiction: "Kolwezi",
          status: "open",
          priority: "normal",
          is_visible_to_client: true,
          created_by: lawyerId,
        },
        { onConflict: "reference" }
      )
      .select("id, reference")
      .single(),
    "upsert dossier KMA-2026-002"
  );

  const case3 = must(
    await sb
      .from("legal_cases")
      .upsert(
        {
          reference: "KMA-2026-003",
          client_id: c2.id,
          domain_id: domainId("droit-des-affaires"),
          case_type_id: typeId("redaction-juridique"),
          title: `Sécurisation des contrats fournisseurs — ${c2.display_name}`,
          description:
            "Revue juridique complète et refonte des contrats de prestation logistique et d'approvisionnement en conformité avec les Actes uniformes OHADA.",
          client_summary:
            "Première version annotée prête pour échange. Points clés : délais de paiement, garanties et clause de règlement des différends.",
          jurisdiction: "Kolwezi",
          status: "in_progress",
          priority: "normal",
          is_visible_to_client: true,
          created_by: lawyerId,
        },
        { onConflict: "reference" }
      )
      .select("id, reference")
      .single(),
    "upsert dossier KMA-2026-003"
  );

  const case4 = must(
    await sb
      .from("legal_cases")
      .upsert(
        {
          reference: "KMA-2026-004",
          client_id: c2.id,
          domain_id: domainId("droit-minier"),
          case_type_id: typeId("conseil"),
          title: `Conformité d'un contrat de sous-traitance minière — ${c2.display_name}`,
          description:
            "Audit contractuel et vérification des obligations locales applicables dans le secteur minier du Lualaba avant signature.",
          client_summary:
            "Synthèse des ajustements recommandés transmise. En attente de validation des annexes techniques par la direction.",
          jurisdiction: "Province du Lualaba",
          status: "awaiting_client",
          priority: "high",
          is_visible_to_client: true,
          created_by: lawyerId,
        },
        { onConflict: "reference" }
      )
      .select("id, reference")
      .single(),
    "upsert dossier KMA-2026-004"
  );

  // Événements visibles côté client
  await ensureCaseEvent(case1.id, lawyerId, {
    title: "Réception et inventaire des pièces initiales",
    description: "Contrat de travail, lettre de rupture et six derniers bulletins de paie enregistrés.",
    visible: true,
  });
  await ensureCaseEvent(case1.id, lawyerId, {
    title: "Analyse juridique préliminaire achevée",
    description: "Évaluation des chefs de demande et préparation du projet d'assignation devant la juridiction compétente.",
    visible: true,
  });
  await ensureCaseEvent(case2.id, lawyerId, {
    title: "Ouverture du dossier foncier et locatif",
    description: "Examen de la trame de bail commercial actuelle avant recommandation d'avenant.",
    visible: true,
  });
  await ensureCaseEvent(case3.id, lawyerId, {
    title: "Transmission de la grille de clauses révisées",
    description: "Ajout des clauses de responsabilité, de confidentialité et d'arbitrage OHADA.",
    visible: true,
  });
  await ensureCaseEvent(case4.id, lawyerId, {
    title: "Demande d'annexes techniques complémentaires",
    description: "Merci de transmettre le cahier des charges définitif afin de clôturer la revue de conformité.",
    visible: true,
  });

  // Notes internes strictement réservées à l'avocat
  await ensureCaseNote(case1.id, lawyerId, {
    title: "Stratégie d'audience et pièces manquantes",
    content:
      "Vérifier l'attestation de sortie avant dépôt de la requête. Privilégier la conciliation si la partie adverse propose le règlement intégral des arriérés.",
  });
  await ensureCaseNote(case4.id, lawyerId, {
    title: "Point de vigilance réglementaire",
    content:
      "Contrôler la validité des agréments de sous-traitance et la clause de cession avant la signature définitive.",
  });

  // Tâches et échéances
  await ensureTask(case1.id, lawyerId, {
    title: "Finaliser le mémoire en demande",
    priority: "high",
    status: "in_progress",
    dueAt: daysFromNow(3, 14).toISOString(),
    isLegalDeadline: true,
  });
  await ensureTask(case2.id, lawyerId, {
    title: "Rédiger la note sur la clause de renouvellement du bail",
    priority: "normal",
    status: "todo",
    dueAt: daysFromNow(6, 10).toISOString(),
    isLegalDeadline: false,
  });
  await ensureTask(case3.id, lawyerId, {
    title: "Valider les conditions générales fournisseurs OHADA",
    priority: "normal",
    status: "todo",
    dueAt: daysFromNow(5, 11).toISOString(),
    isLegalDeadline: false,
  });
  await ensureTask(case4.id, lawyerId, {
    title: "Relancer la direction pour les annexes techniques",
    priority: "high",
    status: "todo",
    dueAt: daysFromNow(2, 9).toISOString(),
    isLegalDeadline: false,
  });

  // Rendez-vous
  const rdv1Start = daysFromNow(2, 10);
  await ensureCalendarEvent(case1.id, c1.id, lawyerId, {
    type: "consultation",
    status: "confirmed",
    title: "Point d'avancement avant dépôt du mémoire",
    mode: "in_person",
    location: "Cabinet KMA Légal, Kolwezi",
    startsAt: rdv1Start.toISOString(),
    endsAt: new Date(rdv1Start.getTime() + 3600000).toISOString(),
  });

  const rdv2Start = daysFromNow(5, 15);
  await ensureCalendarEvent(case3.id, c2.id, lawyerId, {
    type: "consultation",
    status: "confirmed",
    title: "Revue contradictoire des contrats fournisseurs",
    mode: "phone",
    location: "Entretien téléphonique",
    startsAt: rdv2Start.toISOString(),
    endsAt: new Date(rdv2Start.getTime() + 3600000).toISOString(),
  });

  // Demandes de consultation
  must(
    await sb.from("consultation_requests").upsert(
      [
        {
          reference_id: "CST-2026-001",
          client_id: c1.id,
          submitted_by: c1.userId,
          requester_name: c1.display_name,
          requester_email: c1.email,
          domain_label: "Droit du travail",
          request_type: "Assistance dans une procédure",
          situation_summary:
            "Demande d'examen préalable des pièces relatives au calcul des indemnités de rupture et aux délais de saisine.",
          preferred_mode: "in_person",
          status: "scheduled",
          source: "client_portal",
        },
        {
          reference_id: "CST-2026-002",
          client_id: c2.id,
          submitted_by: c2.userId,
          requester_name: c2.display_name,
          requester_email: c2.email,
          domain_label: "Droit minier",
          request_type: "Revue d'un contrat avant signature",
          situation_summary:
            "Souhaite une analyse des clauses de conformité locale et de sous-traitance minière pour un nouveau marché dans le Lualaba.",
          preferred_mode: "phone",
          status: "under_review",
          source: "client_portal",
        },
      ],
      { onConflict: "reference_id" }
    ),
    "upsert consultation_requests"
  );

  // Conversations & messages réalistes
  await ensureConversationWithMessages(
    c1.id,
    case1.id,
    c1.userId,
    lawyerId,
    "Suivi du dossier KMA-2026-001",
    [
      {
        role: "CLIENT",
        body: "Bonjour Maître, je vous confirme avoir rassemblé les derniers bulletins de paie demandés pour mon dossier.",
      },
      {
        role: "AVOCAT",
        body: "Bien reçu, merci. Je les intègre au mémoire en demande et nous en faisons le point lors de notre entretien prévu cette semaine.",
      },
    ]
  );

  await ensureConversationWithMessages(
    c2.id,
    case3.id,
    c2.userId,
    lawyerId,
    "Validation des clauses OHADA — KMA-2026-003",
    [
      {
        role: "AVOCAT",
        body: "Bonjour, la première synthèse des ajustements contractuels est prête. Pouvez-vous confirmer le délai de règlement retenu avec vos fournisseurs principaux ?",
      },
      {
        role: "CLIENT",
        body: "Bonjour Maître, nous partons sur un délai standard de 30 jours fin de mois après réception de facture conforme.",
      },
    ]
  );

  // Notifications idempotentes
  must(
    await sb.from("notifications").upsert(
      [
        {
          recipient_user_id: lawyerId,
          kind: "consultation_new",
          title: "Nouvelle demande de consultation",
          body_safe: `Une demande de consultation de ${c2.display_name} est en attente d'examen.`,
          link_path: "/espace-avocat/consultations",
          idempotency_key: "seed-notif-lawyer-cst-2026-002",
        },
        {
          recipient_user_id: c1.userId,
          kind: "appointment_confirmed",
          title: "Rendez-vous confirmé",
          body_safe: "Votre entretien de suivi pour le dossier KMA-2026-001 est confirmé au cabinet à Kolwezi.",
          link_path: "/espace-client/rendez-vous",
          idempotency_key: "seed-notif-c1-rdv-2026-001",
        },
        {
          recipient_user_id: c2.userId,
          kind: "message_received",
          title: "Nouveau message de votre avocat",
          body_safe: "Un nouveau message est disponible dans le fil de votre dossier KMA-2026-003.",
          link_path: "/espace-client/messagerie",
          idempotency_key: "seed-notif-c2-msg-2026-003",
        },
      ],
      { onConflict: "idempotency_key", ignoreDuplicates: true }
    ),
    "upsert notifications"
  );

  console.log("\n✅ Données métier créées avec succès !");
  console.log(`   Avocat : ${LAWYER_NAME} <${LAWYER_EMAIL}>`);
  console.log(`   Clients : ${clientRecords.map((r) => `${r.display_name} <${r.email}>`).join(", ")}`);
  console.log("   Dossiers : KMA-2026-001, KMA-2026-002, KMA-2026-003, KMA-2026-004");
}

main().catch((err) => {
  console.error("❌ Erreur seed DEV :", err.message);
  process.exit(1);
});
