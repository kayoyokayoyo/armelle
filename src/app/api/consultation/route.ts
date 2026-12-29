import { NextResponse } from "next/server";
import { consultationFormSchema } from "@/schemas/forms";
import { dispatchConsultationSubmission } from "@/services/submissions";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

function mapPreferredMode(value: string): "in_person" | "phone" | "whatsapp" | "email" | "tbd" {
  const lower = value.toLowerCase();
  if (lower.includes("présentiel")) return "in_person";
  if (lower.includes("téléphone")) return "phone";
  if (lower.includes("whatsapp")) return "whatsapp";
  if (lower.includes("email")) return "email";
  return "tbd";
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Format de requête invalide." },
      { status: 400 }
    );
  }

  const parsed = consultationFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Certaines informations requises sont invalides ou incomplètes.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json(
      { ok: false, message: "Requête rejetée." },
      { status: 400 }
    );
  }

  const result = await dispatchConsultationSubmission(parsed.data);

  // Persistance directe dans Supabase si configuré (sans impacter la réponse si absent)
  const admin = createSupabaseAdminClient();
  let dbSavedRef: string | null = null;
  if (admin) {
    const ref = result.status === "delivered" ? result.referenceId : `CST-${Date.now().toString(36).toUpperCase()}`;
    const { error: dbErr } = await admin.from("consultation_requests").insert({
      reference_id: ref,
      requester_name: parsed.data.fullName,
      requester_email: parsed.data.email,
      requester_phone: parsed.data.phone,
      domain_label: parsed.data.domain,
      request_type: parsed.data.requestType,
      situation_summary: parsed.data.situationSummary,
      preferred_mode: mapPreferredMode(parsed.data.preferredContact),
      availability_note: parsed.data.availability,
      status: "new",
      source: "public_web",
    });
    if (!dbErr) dbSavedRef = ref;
  }

  if (result.status === "delivered" || dbSavedRef) {
    return NextResponse.json({
      ok: true,
      delivered: true,
      referenceId: dbSavedRef ?? (result.status === "delivered" ? result.referenceId : undefined),
      message:
        "Votre demande de consultation a bien été transmise à Me KABILA MUTEKE ARMEL. Elle fera l'objet d'un examen préalable avant toute confirmation et communication des honoraires.",
    });
  }

  if (result.status === "not_configured") {
    return NextResponse.json(
      {
        ok: false,
        delivered: false,
        code: "NOT_CONFIGURED",
        message: result.message,
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    {
      ok: false,
      delivered: false,
      code: "DELIVERY_ERROR",
      message: result.message,
    },
    { status: 502 }
  );
}
