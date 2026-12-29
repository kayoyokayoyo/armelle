import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const STATUS_META: Record<
  string,
  { label: string; description: string; tone: "info" | "warning" | "success" | "neutral" }
> = {
  new: {
    label: "Demande reçue",
    description:
      "Votre demande a bien été enregistrée et est en attente d'examen préalable par Me KABILA MUTEKE ARMEL.",
    tone: "info",
  },
  in_review: {
    label: "En cours d'examen",
    description:
      "L'avocat analyse actuellement les éléments transmis afin de définir les modalités d'échange.",
    tone: "warning",
  },
  reviewing: {
    label: "En cours d'examen",
    description:
      "L'avocat analyse actuellement les éléments transmis afin de définir les modalités d'échange.",
    tone: "warning",
  },
  accepted: {
    label: "Acceptée",
    description:
      "Votre demande a été retenue. Vous serez contacté selon le mode d'échange souhaité pour convenir des modalités.",
    tone: "success",
  },
  scheduled: {
    label: "Échange planifié",
    description:
      "Les modalités de consultation ont été fixées avec le cabinet.",
    tone: "success",
  },
  completed: {
    label: "Traitée",
    description: "Cette demande de consultation a été traitée.",
    tone: "success",
  },
  archived: {
    label: "Clôturée",
    description: "Cette demande est désormais clôturée.",
    tone: "neutral",
  },
  closed: {
    label: "Clôturée",
    description: "Cette demande est désormais clôturée.",
    tone: "neutral",
  },
  declined: {
    label: "Non retenue",
    description:
      "Le cabinet n'est pas en mesure de donner suite à cette demande. Un message d'explication vous a été ou vous sera adressé.",
    tone: "neutral",
  },
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawRef = searchParams.get("ref")?.trim().toUpperCase() ?? "";

  if (!rawRef || rawRef.length < 4 || rawRef.length > 64) {
    return NextResponse.json(
      { ok: false, message: "Veuillez saisir un numéro de référence valide." },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      {
        ok: false,
        message: "Le service de suivi est temporairement indisponible.",
      },
      { status: 503 }
    );
  }

  const { data, error } = await admin
    .from("consultation_requests")
    .select(
      "reference_id, status, domain_label, request_type, preferred_mode, created_at"
    )
    .ilike("reference_id", rawRef)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { ok: false, message: "Impossible de consulter cette référence." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Aucune demande ne correspond à ce numéro de référence. Vérifiez la saisie et réessayez.",
      },
      { status: 404 }
    );
  }

  const meta = STATUS_META[data.status] ?? {
    label: "Enregistrée",
    description: "Votre demande est enregistrée auprès du cabinet.",
    tone: "info" as const,
  };

  return NextResponse.json({
    ok: true,
    request: {
      referenceId: data.reference_id,
      status: data.status,
      statusLabel: meta.label,
      statusDescription: meta.description,
      tone: meta.tone,
      domain: data.domain_label,
      requestType: data.request_type,
      preferredMode: data.preferred_mode,
      createdAt: data.created_at,
    },
  });
}
