"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ConsultationMode } from "@/types/private";
import type { ActionResult } from "@/app/espace-avocat/actions";

export async function submitClientConsultationAction(formData: FormData): Promise<ActionResult> {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const domainLabel = String(formData.get("domain_label") || "").trim();
  const requestType = String(formData.get("request_type") || "Premier entretien d'orientation").trim();
  const summary = String(formData.get("situation_summary") || "").trim();
  const preferredMode = ((formData.get("preferred_mode") as ConsultationMode) || "tbd");

  if (!domainLabel || summary.length < 15) {
    return { ok: false, message: "Veuillez préciser le domaine et décrire brièvement votre besoin (15 caractères minimum)." };
  }

  const ref = `CST-${new Date().getFullYear()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

  const { error } = await supabase.from("consultation_requests").insert({
    reference_id: ref,
    client_id: session.clientId,
    submitted_by: session.userId,
    requester_name: session.fullName,
    requester_email: session.email,
    domain_label: domainLabel,
    request_type: requestType,
    situation_summary: summary,
    preferred_mode: preferredMode,
    status: "new",
    source: "client_portal",
  });

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-client/consultations");
  revalidatePath("/espace-client");
  revalidatePath("/espace-avocat/consultations");
  return {
    ok: true,
    message: `Votre demande (${ref}) a bien été enregistrée. Elle fera l'objet d'un examen préalable avant communication des honoraires et modalités.`,
  };
}

export async function requestAppointmentChangeAction(
  eventId: string,
  note: string
): Promise<ActionResult> {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  if (note.trim().length < 5) {
    return { ok: false, message: "Veuillez indiquer brièvement le motif du report ou de l'annulation." };
  }

  const { error } = await supabase
    .from("calendar_events")
    .update({
      reschedule_requested_by_client: true,
      client_request_note: note.trim(),
    })
    .eq("id", eventId)
    .eq("client_id", session.clientId);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-client/rendez-vous");
  revalidatePath("/espace-avocat/agenda");
  return { ok: true, message: "Votre demande de modification a été transmise à Me KABILA MUTEKE ARMEL." };
}
