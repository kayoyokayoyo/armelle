import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const nowIso = new Date().toISOString();

  try {
    await admin
      .from("profiles")
      .update({ last_seen_at: nowIso })
      .eq("id", session.userId);

    if (session.role === "CLIENT" && session.clientId) {
      await admin
        .from("clients")
        .update({ last_seen_at: nowIso })
        .eq("id", session.clientId);
    }
  } catch {
    // Tolère l'absence éventuelle de la colonne avant application de la migration SQL
  }

  return NextResponse.json({ ok: true, lastSeenAt: nowIso });
}
