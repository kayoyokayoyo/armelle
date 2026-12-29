"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/security/audit";
import { createNotification } from "@/lib/notifications";
import { isSmtpConfigured, sendEmailViaSmtp } from "@/lib/email/smtp";
import type {
  CasePriority,
  CaseStatusValue,
  ClientType,
  TaskStatus,
} from "@/types/private";

export type ActionResult<T = unknown> =
  | { ok: true; message: string; data?: T }
  | { ok: false; message: string };

function generateCode(prefix: string): string {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}-${year}-${rand}`;
}

/* ============================================================================
 * CLIENTS & INVITATIONS
 * ============================================================================ */

export async function createClientAction(formData: FormData): Promise<ActionResult<{ id: string }>> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const clientType = (formData.get("client_type") as ClientType) || "individual";
  const displayName = String(formData.get("display_name") || "").trim();
  if (displayName.length < 2) {
    return { ok: false, message: "Le nom ou la raison sociale doit contenir au moins 2 caractères." };
  }

  const email = String(formData.get("email") || "").trim().toLowerCase() || null;
  const phone = String(formData.get("phone") || "").trim() || null;

  // Vérifie qu'aucun client actif ne possède déjà le même email ou numéro de téléphone
  if (email) {
    const { data: existingByEmail } = await supabase
      .from("clients")
      .select("client_code, display_name")
      .eq("is_archived", false)
      .ilike("email", email)
      .limit(1)
      .maybeSingle();
    if (existingByEmail) {
      return {
        ok: false,
        message: `Un client existe déjà avec cette adresse email (${existingByEmail.client_code} — ${existingByEmail.display_name}).`,
      };
    }
  }

  if (phone) {
    const { data: existingByPhone } = await supabase
      .from("clients")
      .select("client_code, display_name")
      .eq("is_archived", false)
      .eq("phone", phone)
      .limit(1)
      .maybeSingle();
    if (existingByPhone) {
      return {
        ok: false,
        message: `Un client existe déjà avec ce numéro de téléphone (${existingByPhone.client_code} — ${existingByPhone.display_name}).`,
      };
    }
  }

  const clientCode = generateCode("CLI");
  const { data, error } = await supabase
    .from("clients")
    .insert({
      client_code: clientCode,
      client_type: clientType,
      display_name: displayName,
      first_name: String(formData.get("first_name") || "").trim() || null,
      last_name: String(formData.get("last_name") || "").trim() || null,
      company_name: String(formData.get("company_name") || "").trim() || null,
      registration_ref: String(formData.get("registration_ref") || "").trim() || null,
      email,
      phone,
      whatsapp: String(formData.get("whatsapp") || "").trim() || null,
      address: String(formData.get("address") || "").trim() || null,
      city: String(formData.get("city") || "Kolwezi").trim(),
      province: String(formData.get("province") || "Lualaba").trim(),
      country: String(formData.get("country") || "République démocratique du Congo").trim(),
      internal_notes: String(formData.get("internal_notes") || "").trim() || null,
      created_by: session.userId,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, message: error?.message ?? "Erreur lors de la création de la fiche client." };
  }

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: "client.created",
    entityType: "client",
    entityId: data.id,
    summary: `Création de la fiche client ${clientCode}`,
  });

  revalidatePath("/espace-avocat/clients");
  revalidatePath("/espace-avocat");
  return { ok: true, message: "Fiche client créée avec succès.", data: { id: data.id } };
}

export async function updateClientAction(clientId: string, formData: FormData): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const displayName = String(formData.get("display_name") || "").trim();
  if (displayName.length < 2) {
    return { ok: false, message: "Le nom du client est requis." };
  }

  const { error } = await supabase
    .from("clients")
    .update({
      display_name: displayName,
      email: String(formData.get("email") || "").trim() || null,
      phone: String(formData.get("phone") || "").trim() || null,
      whatsapp: String(formData.get("whatsapp") || "").trim() || null,
      address: String(formData.get("address") || "").trim() || null,
      city: String(formData.get("city") || "Kolwezi").trim(),
      province: String(formData.get("province") || "Lualaba").trim(),
      internal_notes: String(formData.get("internal_notes") || "").trim() || null,
    })
    .eq("id", clientId);

  if (error) return { ok: false, message: error.message };

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: "client.updated",
    entityType: "client",
    entityId: clientId,
    summary: "Mise à jour de la fiche client",
  });

  revalidatePath(`/espace-avocat/clients/${clientId}`);
  revalidatePath("/espace-avocat/clients");
  return { ok: true, message: "Fiche client mise à jour." };
}

export async function inviteClientAction(
  clientId: string,
  email: string
): Promise<ActionResult<{ activationUrl: string }>> {
  const session = await requireLawyer();
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { ok: false, message: "Clé serveur Supabase (service_role) non configurée." };
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { ok: false, message: "Adresse email invalide." };
  }

  // Révoque les anciennes invitations en attente pour ce client
  await admin
    .from("client_invitations")
    .update({ status: "revoked", revoked_at: new Date().toISOString(), revoked_by: session.userId })
    .eq("client_id", clientId)
    .eq("status", "pending");

  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { error } = await admin.from("client_invitations").insert({
    client_id: clientId,
    email: cleanEmail,
    token_hash: tokenHash,
    status: "pending",
    expires_at: expiresAt,
    invited_by: session.userId,
  });

  if (error) return { ok: false, message: error.message };

  await admin
    .from("clients")
    .update({ email: cleanEmail, portal_status: "invited" })
    .eq("id", clientId);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  const activationUrl = `${siteUrl}/activation/${rawToken}`;

  const subject = "Invitation à votre espace client — Me KABILA MUTEKE ARMEL";
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;color:#0f1f33;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:4px;background:#ffffff;">
      <p style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#2b6cb0;margin:0 0 8px;font-weight:600;">KABILA MUTEKE ARMEL — AVOCAT</p>
      <h2 style="margin:0 0 12px;font-size:20px;color:#0f1f33;">Invitation à votre espace client sécurisé</h2>
      <p style="font-size:14px;line-height:1.6;color:#334155;margin:0;">Me KABILA MUTEKE ARMEL vous invite à activer votre accès personnel au portail client KMA Juridique. Ce lien individuel est valable 7 jours.</p>
      <p style="margin-top:22px;">
        <a href="${activationUrl}" style="display:inline-block;background:#2b6cb0;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:4px;font-size:14px;font-weight:600;">Activer mon espace client</a>
      </p>
      <p style="margin-top:16px;font-size:12px;color:#64748b;word-break:break-all;">Lien direct : <a href="${activationUrl}" style="color:#2b6cb0;">${activationUrl}</a></p>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0 14px;" />
      <p style="margin:0;font-size:12px;color:#64748b;">Barreau du Lualaba · Kolwezi, Lualaba — RDC<br/>Si vous n'attendiez pas cette invitation, ignorez simplement ce message.</p>
    </div>
  `;
  const text = `KABILA MUTEKE ARMEL — AVOCAT\n\nMe KABILA MUTEKE ARMEL vous invite à activer votre accès personnel au portail client KMA Juridique (lien valable 7 jours) :\n\n${activationUrl}\n\nSi vous n'attendiez pas cette invitation, ignorez ce message.`;

  let emailSent = false;
  if (isSmtpConfigured()) {
    const smtpRes = await sendEmailViaSmtp({
      to: cleanEmail,
      subject,
      html,
      text,
    });
    emailSent = smtpRes.ok;
  }

  if (!emailSent) {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.RESEND_FROM_EMAIL?.trim();
    if (apiKey && from) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [cleanEmail],
            subject,
            html,
            text,
          }),
        });
        emailSent = res.ok;
      } catch {
        emailSent = false;
      }
    }
  }

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: "client.invited",
    entityType: "client",
    entityId: clientId,
    summary: emailSent
      ? `Invitation envoyée par email à ${cleanEmail}`
      : `Invitation créée pour ${cleanEmail} (email non transmis)`,
  });

  revalidatePath(`/espace-avocat/clients/${clientId}`);
  return {
    ok: true,
    message: emailSent
      ? `Invitation envoyée par email à ${cleanEmail} (lien valable 7 jours).`
      : "Invitation créée (valable 7 jours). Copiez le lien ci-dessous pour le transmettre manuellement.",
    data: { activationUrl },
  };
}

export async function revokeClientInvitationAction(clientId: string, invitationId: string): Promise<ActionResult> {
  const session = await requireLawyer();
  const admin = createSupabaseAdminClient();
  if (!admin) return { ok: false, message: "Service non configuré." };

  const { error } = await admin
    .from("client_invitations")
    .update({ status: "revoked", revoked_at: new Date().toISOString(), revoked_by: session.userId })
    .eq("id", invitationId)
    .eq("client_id", clientId);

  if (error) return { ok: false, message: error.message };

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: "client.invitation_revoked",
    entityType: "client",
    entityId: clientId,
    summary: "Révocation d'une invitation client",
  });

  revalidatePath(`/espace-avocat/clients/${clientId}`);
  return { ok: true, message: "Invitation révoquée." };
}

export async function setClientAccessStatusAction(
  clientId: string,
  status: "active" | "suspended" | "revoked"
): Promise<ActionResult> {
  const session = await requireLawyer();
  const admin = createSupabaseAdminClient();
  if (!admin) return { ok: false, message: "Service non configuré." };

  const { data: client } = await admin
    .from("clients")
    .select("user_id")
    .eq("id", clientId)
    .maybeSingle();

  await admin.from("clients").update({ portal_status: status }).eq("id", clientId);
  if (client?.user_id) {
    await admin.from("profiles").update({ account_status: status }).eq("id", client.user_id);
  }

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: `client.access_${status}`,
    entityType: "client",
    entityId: clientId,
    summary: `Statut d'accès client défini sur ${status}`,
  });

  revalidatePath(`/espace-avocat/clients/${clientId}`);
  revalidatePath("/espace-avocat/clients");
  return {
    ok: true,
    message:
      status === "active"
        ? "Accès client réactivé."
        : status === "suspended"
        ? "Accès client suspendu."
        : "Accès client révoqué.",
  };
}

/* ============================================================================
 * DOSSIERS JURIDIQUES & WORKFLOWS
 * ============================================================================ */

export async function createCaseAction(formData: FormData): Promise<ActionResult<{ id: string }>> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const clientId = String(formData.get("client_id") || "").trim();
  const title = String(formData.get("title") || "").trim();
  if (!clientId || title.length < 3) {
    return { ok: false, message: "Le client et l'intitulé du dossier sont obligatoires." };
  }

  const caseTypeId = String(formData.get("case_type_id") || "").trim() || null;
  let workflowTemplateId: string | null = null;
  let firstStepId: string | null = null;

  if (caseTypeId) {
    const { data: wt } = await supabase
      .from("workflow_templates")
      .select("id")
      .eq("case_type_id", caseTypeId)
      .eq("is_active", true)
      .limit(1)
      .maybeSingle();

    if (wt) {
      workflowTemplateId = wt.id;
      const { data: firstStep } = await supabase
        .from("workflow_steps")
        .select("id")
        .eq("workflow_template_id", wt.id)
        .order("sort_order", { ascending: true })
        .limit(1)
        .maybeSingle();
      firstStepId = firstStep?.id ?? null;
    }
  }

  const reference = generateCode("KMA");
  const { data, error } = await supabase
    .from("legal_cases")
    .insert({
      reference,
      client_id: clientId,
      domain_id: String(formData.get("domain_id") || "").trim() || null,
      case_type_id: caseTypeId,
      workflow_template_id: workflowTemplateId,
      current_step_id: firstStepId,
      title,
      description: String(formData.get("description") || "").trim() || null,
      client_summary: String(formData.get("client_summary") || "").trim() || null,
      jurisdiction: String(formData.get("jurisdiction") || "").trim() || null,
      role_number: String(formData.get("role_number") || "").trim() || null,
      status: "open",
      priority: ((formData.get("priority") as CasePriority) || "normal"),
      next_action: String(formData.get("next_action") || "").trim() || null,
      is_visible_to_client: formData.get("is_visible_to_client") === "on",
      created_by: session.userId,
    })
    .select("id")
    .single();

  if (error || !data) return { ok: false, message: error?.message ?? "Erreur création dossier." };

  await supabase.from("case_status_history").insert({
    case_id: data.id,
    from_status: null,
    to_status: "open",
    reason: "Ouverture du dossier",
    is_published_to_client: formData.get("is_visible_to_client") === "on",
    changed_by: session.userId,
  });

  if (firstStepId) {
    await supabase.from("case_stage_history").insert({
      case_id: data.id,
      from_step_id: null,
      to_step_id: firstStepId,
      note: "Initialisation du workflow",
      is_published_to_client: true,
      changed_by: session.userId,
    });
  }

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: "case.created",
    entityType: "legal_case",
    entityId: data.id,
    summary: `Ouverture du dossier ${reference}`,
  });

  revalidatePath("/espace-avocat/dossiers");
  revalidatePath("/espace-avocat");
  return { ok: true, message: `Dossier ${reference} créé.`, data: { id: data.id } };
}

export async function updateCaseStatusAction(
  caseId: string,
  newStatus: CaseStatusValue,
  reason: string,
  publishToClient: boolean
): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const { data: current } = await supabase
    .from("legal_cases")
    .select("status, reference, client_id, clients(user_id, email)")
    .eq("id", caseId)
    .single();

  if (!current) return { ok: false, message: "Dossier introuvable." };

  if (current.status === "closed" || current.status === "archived") {
    if (newStatus !== "archived" && reason.trim().length < 5) {
      return {
        ok: false,
        message: "Une justification est obligatoire pour rouvrir un dossier clôturé ou archivé.",
      };
    }
  }

  const patch: Record<string, unknown> = { status: newStatus };
  const now = new Date().toISOString();
  if (newStatus === "closed") {
    patch.closed_at = now;
    patch.closure_reason = reason.trim() || null;
  } else if (newStatus === "archived") {
    patch.archived_at = now;
  } else if (current.status === "closed" || current.status === "archived") {
    patch.reopened_at = now;
    patch.reopen_reason = reason.trim();
  }

  const { error } = await supabase.from("legal_cases").update(patch).eq("id", caseId);
  if (error) return { ok: false, message: error.message };

  await supabase.from("case_status_history").insert({
    case_id: caseId,
    from_status: current.status,
    to_status: newStatus,
    reason: reason.trim() || null,
    is_published_to_client: publishToClient,
    changed_by: session.userId,
  });

  if (publishToClient) {
    const clientRel = current.clients as unknown as { user_id?: string | null; email?: string | null } | null;
    if (clientRel?.user_id) {
      await createNotification({
        recipientUserId: clientRel.user_id,
        recipientEmail: clientRel.email,
        kind: "case_status",
        title: `Mise à jour du dossier ${current.reference}`,
        bodySafe: `Le statut de votre dossier ${current.reference} a été mis à jour. Connectez-vous pour consulter les détails autorisés.`,
        linkPath: `/espace-client/dossiers/${caseId}`,
        entityType: "legal_case",
        entityId: caseId,
        idempotencyKey: `case-status-${caseId}-${newStatus}-${Date.now()}`,
        sendEmail: true,
      });
    }
  }

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: newStatus === "closed" ? "case.closed" : newStatus === "archived" ? "case.archived" : "case.status_changed",
    entityType: "legal_case",
    entityId: caseId,
    summary: `Statut dossier ${current.reference} : ${current.status} → ${newStatus}`,
  });

  revalidatePath(`/espace-avocat/dossiers/${caseId}`);
  revalidatePath("/espace-avocat/dossiers");
  revalidatePath("/espace-client/dossiers");
  return { ok: true, message: "Statut du dossier mis à jour." };
}

export async function updateCaseStepAction(
  caseId: string,
  stepId: string,
  note: string,
  publishToClient: boolean
): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const { data: current } = await supabase
    .from("legal_cases")
    .select("current_step_id, reference")
    .eq("id", caseId)
    .single();

  if (!current) return { ok: false, message: "Dossier introuvable." };

  const { error } = await supabase
    .from("legal_cases")
    .update({ current_step_id: stepId })
    .eq("id", caseId);

  if (error) return { ok: false, message: error.message };

  await supabase.from("case_stage_history").insert({
    case_id: caseId,
    from_step_id: current.current_step_id,
    to_step_id: stepId,
    note: note.trim() || null,
    is_published_to_client: publishToClient,
    changed_by: session.userId,
  });

  revalidatePath(`/espace-avocat/dossiers/${caseId}`);
  revalidatePath(`/espace-client/dossiers/${caseId}`);
  return { ok: true, message: "Étape du workflow mise à jour." };
}

export async function addCaseNoteAction(
  caseId: string,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const content = String(formData.get("content") || "").trim();
  if (!content) return { ok: false, message: "Le contenu de la note est requis." };

  const { error } = await supabase.from("case_notes").insert({
    case_id: caseId,
    title: String(formData.get("title") || "").trim() || null,
    content,
    is_internal: true,
    created_by: session.userId,
  });

  if (error) return { ok: false, message: error.message };
  revalidatePath(`/espace-avocat/dossiers/${caseId}`);
  return { ok: true, message: "Note interne enregistrée." };
}

export async function addCaseEventAction(
  caseId: string,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const title = String(formData.get("title") || "").trim();
  if (!title) return { ok: false, message: "Le titre de l'événement est requis." };

  const eventDate = String(formData.get("event_date") || "").trim();
  const { error } = await supabase.from("case_events").insert({
    case_id: caseId,
    title,
    description: String(formData.get("description") || "").trim() || null,
    event_date: eventDate ? new Date(eventDate).toISOString() : new Date().toISOString(),
    is_visible_to_client: formData.get("is_visible_to_client") === "on",
    created_by: session.userId,
  });

  if (error) return { ok: false, message: error.message };
  revalidatePath(`/espace-avocat/dossiers/${caseId}`);
  revalidatePath(`/espace-client/dossiers/${caseId}`);
  return { ok: true, message: "Événement ajouté au dossier." };
}

export async function addCasePartyAction(
  caseId: string,
  formData: FormData
): Promise<ActionResult> {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const fullName = String(formData.get("full_name") || "").trim();
  const partyRole = String(formData.get("party_role") || "").trim();
  if (!fullName || !partyRole) {
    return { ok: false, message: "Le nom et la qualité de la partie sont requis." };
  }

  const { error } = await supabase.from("case_parties").insert({
    case_id: caseId,
    full_name: fullName,
    party_role: partyRole,
    organization: String(formData.get("organization") || "").trim() || null,
    contact_info: String(formData.get("contact_info") || "").trim() || null,
    is_visible_to_client: formData.get("is_visible_to_client") === "on",
  });

  if (error) return { ok: false, message: error.message };
  revalidatePath(`/espace-avocat/dossiers/${caseId}`);
  return { ok: true, message: "Partie ajoutée au dossier." };
}

export async function updateCaseClientSummaryAction(
  caseId: string,
  clientSummary: string,
  isVisibleToClient: boolean
): Promise<ActionResult> {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const { error } = await supabase
    .from("legal_cases")
    .update({
      client_summary: clientSummary.trim() || null,
      is_visible_to_client: isVisibleToClient,
    })
    .eq("id", caseId);

  if (error) return { ok: false, message: error.message };
  revalidatePath(`/espace-avocat/dossiers/${caseId}`);
  revalidatePath(`/espace-client/dossiers/${caseId}`);
  return { ok: true, message: "Visibilité et résumé client mis à jour." };
}

/* ============================================================================
 * TÂCHES & ÉCHÉANCES
 * ============================================================================ */

export async function createTaskAction(formData: FormData): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const title = String(formData.get("title") || "").trim();
  if (!title) return { ok: false, message: "L'intitulé de la tâche est obligatoire." };

  const dueRaw = String(formData.get("due_at") || "").trim();
  const isLegalDeadline = formData.get("is_legal_deadline") === "on";

  const { error } = await supabase.from("tasks").insert({
    title,
    description: String(formData.get("description") || "").trim() || null,
    case_id: String(formData.get("case_id") || "").trim() || null,
    priority: ((formData.get("priority") as CasePriority) || "normal"),
    due_at: dueRaw ? new Date(dueRaw).toISOString() : null,
    is_legal_deadline: isLegalDeadline,
    deadline_validated_by: isLegalDeadline ? session.userId : null,
    deadline_validated_at: isLegalDeadline ? new Date().toISOString() : null,
    created_by: session.userId,
  });

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-avocat/taches");
  revalidatePath("/espace-avocat");
  return { ok: true, message: "Tâche enregistrée." };
}

export async function updateTaskStatusAction(
  taskId: string,
  status: TaskStatus,
  closureNote?: string
): Promise<ActionResult> {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base de données non configurée." };

  const { error } = await supabase
    .from("tasks")
    .update({
      status,
      completed_at: status === "completed" ? new Date().toISOString() : null,
      closure_note: closureNote?.trim() || null,
    })
    .eq("id", taskId);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-avocat/taches");
  revalidatePath("/espace-avocat");
  return { ok: true, message: "Tâche mise à jour." };
}
