import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { logAuditEvent } from "@/lib/security/audit";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "NON_AUTHENTIFIE" }, { status: 401 });
  }
  if (session.accountStatus !== "active") {
    return NextResponse.json({ ok: false, error: "COMPTE_SUSPENDU" }, { status: 403 });
  }

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: session.role,
    action: "auth.login",
    entityType: "profile",
    entityId: session.userId,
    summary: `Connexion réussie (${session.role})`,
  });

  if (session.role === "AVOCAT") {
    return NextResponse.json({ ok: true, role: "AVOCAT", redirectTo: "/espace-avocat" });
  }
  if (session.role === "CLIENT" && session.clientId) {
    return NextResponse.json({ ok: true, role: "CLIENT", redirectTo: "/espace-client" });
  }

  return NextResponse.json({ ok: false, error: "ROLE_INVALIDE" }, { status: 403 });
}
