import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ cases: [], clients: [] }, { status: 401 });
  }

  const raw = request.nextUrl.searchParams.get("q") ?? "";
  const q = raw.trim().slice(0, 80).replace(/[,%()]/g, "");
  if (q.length < 1) {
    return NextResponse.json({ cases: [], clients: [] });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ cases: [], clients: [] });
  }

  if (session.role === "AVOCAT") {
    const [casesRes, clientsRes] = await Promise.all([
      supabase
        .from("legal_cases")
        .select("id, reference, title, status, clients(display_name)")
        .or(`reference.ilike.%${q}%,title.ilike.%${q}%`)
        .order("updated_at", { ascending: false })
        .limit(5),
      supabase
        .from("clients")
        .select("id, client_code, display_name, email")
        .eq("is_archived", false)
        .or(`display_name.ilike.%${q}%,client_code.ilike.%${q}%,email.ilike.%${q}%`)
        .order("display_name", { ascending: true })
        .limit(4),
    ]);

    const cases = (casesRes.data ?? []).map((c) => {
      const clientRow = c.clients as unknown as { display_name: string } | null;
      return {
        id: c.id,
        reference: c.reference,
        title: c.title,
        status: c.status,
        subtitle: clientRow?.display_name ?? null,
      };
    });

    const clients = (clientsRes.data ?? []).map((cl) => ({
      id: cl.id,
      code: cl.client_code,
      name: cl.display_name,
      email: cl.email,
    }));

    return NextResponse.json({ cases, clients });
  }

  const casesRes = await supabase
    .from("legal_cases")
    .select("id, reference, title, status")
    .eq("client_id", session.clientId)
    .eq("is_visible_to_client", true)
    .or(`reference.ilike.%${q}%,title.ilike.%${q}%`)
    .order("updated_at", { ascending: false })
    .limit(5);

  const cases = (casesRes.data ?? []).map((c) => ({
    id: c.id,
    reference: c.reference,
    title: c.title,
    status: c.status,
    subtitle: null,
  }));

  return NextResponse.json({ cases, clients: [] });
}
