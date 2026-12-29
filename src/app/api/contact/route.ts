import { NextResponse } from "next/server";
import { contactFormSchema } from "@/schemas/forms";
import { dispatchContactSubmission } from "@/services/submissions";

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

  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Certains champs comportent des erreurs. Veuillez vérifier votre saisie.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  // Protection anti-spam silencieuse
  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json(
      { ok: false, message: "Requête rejetée." },
      { status: 400 }
    );
  }

  const result = await dispatchContactSubmission(parsed.data);

  if (result.status === "delivered") {
    return NextResponse.json({
      ok: true,
      delivered: true,
      referenceId: result.referenceId,
      message:
        "Votre message a bien été transmis à Me KABILA MUTEKE ARMEL. Nous vous remercions pour votre prise de contact.",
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
