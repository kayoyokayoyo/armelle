"use server";

import { revalidatePath } from "next/cache";
import { requireLawyer, requireSession } from "@/lib/auth/session";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/security/audit";
import { createNotification } from "@/lib/notifications";
import type {
  CalendarEventStatus,
  CalendarEventType,
  ConsultationMode,
  ConsultationStatus,
} from "@/types/private";
import type { ActionResult } from "@/app/espace-avocat/actions";

export async function updateConsultationAction(
  id: string,
  payload: {
    status: ConsultationStatus;
    feesNote: string;
    agreedMode: ConsultationMode;
    lawyerResponsePublic: string;
    internalNotes: string;
  }
): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const patch: Record<string, unknown> = {
    status: payload.status,
    fees_note: payload.feesNote.trim() || null,
    agreed_mode: payload.agreedMode,
    lawyer_response_public: payload.lawyerResponsePublic.trim() || null,
    internal_notes: payload.internalNotes.trim() || null,
    reviewed_by: session.userId,
    reviewed_at: new Date().toISOString(),
  };

  if (payload.status === "fees_communicated") {
    patch.fees_communicated_at = new Date().toISOString();
  }
  if (payload.status === "scheduled") {
    patch.agreed_at = new Date().toISOString();
  }

  const { data: req, error } = await supabase
    .from("consultation_requests")
    .update(patch)
    .eq("id", id)
    .select("reference_id, client_id, clients(user_id, email)")
    .single();

  if (error || !req) return { ok: false, message: error?.message ?? "Erreur mise à jour." };

  const clientRel = req.clients as unknown as { user_id?: string | null; email?: string | null } | null;
  if (clientRel?.user_id) {
    await createNotification({
      recipientUserId: clientRel.user_id,
      recipientEmail: clientRel.email,
      kind: "consultation_update",
      title: `Suite donnée à votre demande ${req.reference_id}`,
      bodySafe: "KMA Légal a mis à jour le statut de votre demande de consultation.",
      linkPath: "/espace-client/consultations",
      entityType: "consultation_request",
      entityId: id,
      idempotencyKey: `consult-${id}-${payload.status}-${Date.now()}`,
      sendEmail: true,
    });
  }

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: "consultation.updated",
    entityType: "consultation_request",
    entityId: id,
    summary: `Demande ${req.reference_id} → ${payload.status}`,
  });

  revalidatePath("/espace-avocat/consultations");
  revalidatePath("/espace-client/consultations");
  return { ok: true, message: "Demande de consultation mise à jour." };
}

export async function createCalendarEventAction(formData: FormData): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const title = String(formData.get("title") || "").trim();
  const startsAtRaw = String(formData.get("starts_at") || "").trim();
  const endsAtRaw = String(formData.get("ends_at") || "").trim();

  if (!title || !startsAtRaw) {
    return { ok: false, message: "Le titre et la date de début sont obligatoires." };
  }

  const startsAt = new Date(startsAtRaw);
  const endsAt = endsAtRaw ? new Date(endsAtRaw) : new Date(startsAt.getTime() + 60 * 60 * 1000);
  if (endsAt.getTime() < startsAt.getTime()) {
    return { ok: false, message: "L'heure de fin doit être postérieure au début." };
  }

  const { data: conflicts } = await supabase
    .from("calendar_events")
    .select("id, title")
    .neq("status", "cancelled")
    .lt("starts_at", endsAt.toISOString())
    .gt("ends_at", startsAt.toISOString());

  const { error } = await supabase.from("calendar_events").insert({
    title,
    event_type: (formData.get("event_type") as CalendarEventType) || "appointment",
    status: "confirmed",
    description: String(formData.get("description") || "").trim() || null,
    location: String(formData.get("location") || "").trim() || null,
    mode: ((formData.get("mode") as ConsultationMode) || "in_person"),
    starts_at: startsAt.toISOString(),
    ends_at: endsAt.toISOString(),
    client_id: String(formData.get("client_id") || "").trim() || null,
    case_id: String(formData.get("case_id") || "").trim() || null,
    is_visible_to_client: formData.get("is_visible_to_client") === "on",
    created_by: session.userId,
  });

  if (error) return { ok: false, message: error.message };

  revalidatePath("/espace-avocat/agenda");
  revalidatePath("/espace-client/rendez-vous");
  revalidatePath("/espace-avocat");

  const conflictWarning =
    conflicts && conflicts.length > 0
      ? ` Attention : chevauchement indicatif détecté avec « ${conflicts[0].title} ».`
      : "";

  return { ok: true, message: `Événement ajouté à l'agenda privé.${conflictWarning}` };
}

export async function updateCalendarEventStatusAction(
  eventId: string,
  status: CalendarEventStatus,
  reason?: string
): Promise<ActionResult> {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const { error } = await supabase
    .from("calendar_events")
    .update({
      status,
      cancellation_reason: status === "cancelled" ? reason?.trim() || null : null,
      reschedule_requested_by_client: false,
    })
    .eq("id", eventId);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-avocat/agenda");
  revalidatePath("/espace-client/rendez-vous");
  return { ok: true, message: "Statut de l'événement mis à jour." };
}

/* MESSAGERIE (partagée Avocat & Client) */
export async function createConversationAction(formData: FormData): Promise<ActionResult<{ id: string }>> {
  const session = await requireSession();
  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const subject = String(formData.get("subject") || "").trim();
  const body = String(formData.get("body") || "").trim();
  if (!subject || !body) {
    return { ok: false, message: "L'objet et le premier message sont requis." };
  }

  let clientId = session.clientId;
  if (session.role === "AVOCAT") {
    clientId = String(formData.get("client_id") || "").trim() || null;
  }
  if (!clientId) {
    return { ok: false, message: "Veuillez sélectionner un client." };
  }

  const caseId = String(formData.get("case_id") || "").trim() || null;

  const { data: conv, error } = await supabase
    .from("conversations")
    .insert({
      client_id: clientId,
      case_id: caseId,
      subject,
      created_by: session.userId,
      last_message_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error || !conv) return { ok: false, message: error?.message ?? "Erreur création conversation." };

  await supabase.from("messages").insert({
    conversation_id: conv.id,
    sender_id: session.userId,
    sender_role: session.role,
    body,
    delivery_status: "sent",
  });

  // Accusé de réception automatique si message initié par le client
  if (session.role === "CLIENT" && admin) {
    await admin.from("messages").insert({
      conversation_id: conv.id,
      sender_id: null,
      sender_role: "AVOCAT",
      body: "Accusé de réception automatique : votre message a bien été enregistré sur la messagerie sécurisée de KMA Légal. Il sera examiné dès que possible, sans garantie de réponse immédiate.",
      is_auto_ack: true,
      delivery_status: "delivered",
      delivered_at: new Date().toISOString(),
    });
  }

  revalidatePath("/espace-avocat/messagerie");
  revalidatePath("/espace-client/messagerie");
  return { ok: true, message: "Conversation créée.", data: { id: conv.id } };
}

export async function sendMessageAction(
  conversationId: string,
  body: string
): Promise<
  ActionResult<{
    id: string;
    conversation_id: string;
    sender_role: "AVOCAT" | "CLIENT";
    body: string;
    is_auto_ack: boolean;
    delivery_status: string;
    sent_at: string;
  }>
> {
  const session = await requireSession();
  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const cleanBody = body.trim();
  if (!cleanBody) return { ok: false, message: "Le message ne peut pas être vide." };

  const { data: inserted, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_id: session.userId,
      sender_role: session.role,
      body: cleanBody,
      delivery_status: "sent",
    })
    .select("id, conversation_id, sender_role, body, is_auto_ack, delivery_status, sent_at")
    .single();

  if (error || !inserted) {
    return { ok: false, message: error?.message ?? "Impossible d'envoyer le message." };
  }

  await supabase
    .from("conversations")
    .update({ last_message_at: new Date().toISOString() })
    .eq("id", conversationId);

  if (session.role === "CLIENT" && admin) {
    const { data: lawyerRole } = await admin
      .from("user_roles")
      .select("user_id")
      .eq("role", "AVOCAT")
      .limit(1)
      .maybeSingle();

    if (lawyerRole?.user_id) {
      await createNotification({
        recipientUserId: lawyerRole.user_id,
        kind: "new_message",
        title: "Nouveau message client reçu",
        bodySafe: "Un nouveau message sécurisé vous attend dans votre messagerie.",
        linkPath: `/espace-avocat/messagerie?c=${conversationId}`,
        entityType: "conversation",
        entityId: conversationId,
        idempotencyKey: `msg-${conversationId}-${Date.now()}`,
        sendEmail: false,
      });
    }
  }

  revalidatePath("/espace-avocat/messagerie");
  revalidatePath("/espace-client/messagerie");
  return {
    ok: true,
    message: "Message envoyé.",
    data: inserted as {
      id: string;
      conversation_id: string;
      sender_role: "AVOCAT" | "CLIENT";
      body: string;
      is_auto_ack: boolean;
      delivery_status: string;
      sent_at: string;
    },
  };
}

export async function attachConversationToCaseAction(
  conversationId: string,
  caseId: string | null
): Promise<ActionResult> {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const { error } = await supabase
    .from("conversations")
    .update({ case_id: caseId })
    .eq("id", conversationId);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-avocat/messagerie");
  return { ok: true, message: "Rattachement dossier mis à jour." };
}

export async function updateProfileAction(formData: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: String(formData.get("full_name") || session.fullName).trim(),
      phone: String(formData.get("phone") || "").trim() || null,
      timezone: String(formData.get("timezone") || "Africa/Lubumbashi").trim(),
    })
    .eq("id", session.userId);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-avocat/parametres");
  revalidatePath("/espace-client/profil");
  return { ok: true, message: "Profil mis à jour." };
}

export async function markNotificationReadAction(
  notificationId: string
): Promise<ActionResult> {
  const session = await requireSession();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", notificationId)
    .eq("recipient_user_id", session.userId);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-client");
  revalidatePath("/espace-avocat");
  return { ok: true, message: "Notification marquée comme lue." };
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  const session = await requireSession();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("recipient_user_id", session.userId)
    .eq("is_read", false);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-client");
  revalidatePath("/espace-avocat");
  return { ok: true, message: "Toutes les notifications ont été marquées comme lues." };
}

