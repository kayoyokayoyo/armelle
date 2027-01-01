import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Non authentifié." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Base non configurée." }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get("conversationId")?.trim() || null;

  // Vérifier l'accès aux conversations autorisées
  let allowedConvIds: string[] = [];
  if (session.role === "CLIENT") {
    if (!session.clientId) {
      return NextResponse.json({ ok: true, messages: [] });
    }
    const { data: convs } = await supabase
      .from("conversations")
      .select("id")
      .eq("client_id", session.clientId);
    allowedConvIds = (convs ?? []).map((c) => c.id);
    if (conversationId && !allowedConvIds.includes(conversationId)) {
      return NextResponse.json({ ok: false, message: "Accès refusé." }, { status: 403 });
    }
  }

  let msgQuery = supabase
    .from("messages")
    .select(
      "id, conversation_id, sender_role, body, is_auto_ack, delivery_status, sent_at"
    )
    .order("sent_at", { ascending: true });

  if (conversationId) {
    msgQuery = msgQuery.eq("conversation_id", conversationId);
  } else if (session.role === "CLIENT" && allowedConvIds.length > 0) {
    msgQuery = msgQuery.in("conversation_id", allowedConvIds);
  } else if (session.role === "CLIENT") {
    return NextResponse.json({ ok: true, messages: [] });
  }

  const { data: messages, error } = await msgQuery;
  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  let lastSeenByClientId: Record<string, string> = {};
  if (session.role === "AVOCAT") {
    const { data: clientsData, error: clientsErr } = await supabase
      .from("clients")
      .select("id, last_seen_at");
    if (!clientsErr && clientsData) {
      lastSeenByClientId = Object.fromEntries(
        clientsData
          .filter((c) => Boolean(c.last_seen_at))
          .map((c) => [c.id, c.last_seen_at as string])
      );
    }
  }

  return NextResponse.json(
    {
      ok: true,
      messages: messages ?? [],
      lastSeenByClientId,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
