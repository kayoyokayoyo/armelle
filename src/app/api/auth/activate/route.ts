import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/security/audit";

const activateSchema = z.object({
  token: z.string().min(20),
  password: z
    .string()
    .min(10, "Le mot de passe doit contenir au moins 10 caractères.")
    .max(128),
  fullName: z.string().trim().min(2).max(120).optional(),
});

export async function POST(request: Request) {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, message: "Le service d'authentification n'est pas configuré." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = activateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.error.issues[0]?.message ?? "Données invalides." },
      { status: 422 }
    );
  }

  const tokenHash = crypto.createHash("sha256").update(parsed.data.token).digest("hex");

  const { data: invitation } = await admin
    .from("client_invitations")
    .select("id, client_id, email, status, expires_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (!invitation) {
    return NextResponse.json(
      { ok: false, message: "Lien d'invitation introuvable ou invalide." },
      { status: 404 }
    );
  }

  if (invitation.status !== "pending") {
    return NextResponse.json(
      { ok: false, message: "Cette invitation a déjà été utilisée ou révoquée." },
      { status: 409 }
    );
  }

  if (new Date(invitation.expires_at).getTime() < Date.now()) {
    await admin
      .from("client_invitations")
      .update({ status: "expired" })
      .eq("id", invitation.id);
    return NextResponse.json(
      { ok: false, message: "Cette invitation a expiré. Veuillez demander un nouveau lien à votre avocat." },
      { status: 410 }
    );
  }

  const { data: client } = await admin
    .from("clients")
    .select("id, display_name, user_id")
    .eq("id", invitation.client_id)
    .maybeSingle();

  if (!client) {
    return NextResponse.json(
      { ok: false, message: "Fiche client associée introuvable." },
      { status: 404 }
    );
  }

  const finalName = parsed.data.fullName?.trim() || client.display_name;

  let userId = client.user_id;
  if (!userId) {
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: invitation.email,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: { full_name: finalName },
    });

    if (createError || !created.user) {
      return NextResponse.json(
        { ok: false, message: createError?.message ?? "Impossible d'activer le compte." },
        { status: 400 }
      );
    }
    userId = created.user.id;
  } else {
    const { error: updateErr } = await admin.auth.admin.updateUserById(userId, {
      password: parsed.data.password,
    });
    if (updateErr) {
      return NextResponse.json(
        { ok: false, message: updateErr.message },
        { status: 400 }
      );
    }
  }

  await admin.from("profiles").upsert({
    id: userId,
    email: invitation.email,
    full_name: finalName,
    account_status: "active",
  });

  await admin.from("user_roles").upsert({
    user_id: userId,
    role: "CLIENT",
  });

  await admin
    .from("clients")
    .update({ user_id: userId, portal_status: "active" })
    .eq("id", client.id);

  await admin
    .from("client_invitations")
    .update({ status: "accepted", accepted_at: new Date().toISOString() })
    .eq("id", invitation.id);

  await logAuditEvent({
    actorUserId: userId,
    actorRole: "CLIENT",
    action: "client.invitation_accepted",
    entityType: "client",
    entityId: client.id,
    summary: `Activation du compte client ${invitation.email}`,
  });

  return NextResponse.json({
    ok: true,
    email: invitation.email,
    message: "Votre compte a été activé. Vous pouvez maintenant vous connecter.",
  });
}
