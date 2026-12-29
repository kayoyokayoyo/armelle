import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { AgendaManager } from "@/components/private/lawyer/agenda-manager";

export const metadata = { title: "Agenda" };

export default async function AgendaPage() {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let events: Parameters<typeof AgendaManager>[0]["events"] = [];
  let clients: Array<{ id: string; display_name: string }> = [];
  let cases: Array<{ id: string; reference: string; title: string }> = [];

  if (supabase) {
    const [eRes, clRes, caRes] = await Promise.all([
      supabase
        .from("calendar_events")
        .select("*, clients(display_name), legal_cases(reference)")
        .order("starts_at", { ascending: true }),
      supabase.from("clients").select("id, display_name").order("display_name"),
      supabase.from("legal_cases").select("id, reference, title").order("updated_at", { ascending: false }),
    ]);
    events = (eRes.data ?? []) as unknown as typeof events;
    clients = clRes.data ?? [];
    cases = caRes.data ?? [];
  }

  return (
    <div>
      <PageHeader
        title="Agenda privé"
        description="Audiences, consultations convenues, rendez-vous et échéances. Détection indicative des chevauchements (aucune réservation publique)."
      />
      <AgendaManager events={events} clients={clients} cases={cases} />
    </div>
  );
}
