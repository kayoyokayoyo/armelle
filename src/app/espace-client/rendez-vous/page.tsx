import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { ClientAppointmentsList } from "@/components/private/client/client-appointments-list";

export const metadata = { title: "Mes rendez-vous" };

export default async function ClientAppointmentsPage() {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();

  let events: Parameters<typeof ClientAppointmentsList>[0]["events"] = [];
  if (supabase) {
    const { data } = await supabase
      .from("calendar_events")
      .select("id, title, event_type, status, mode, starts_at, ends_at, location, reschedule_requested_by_client")
      .eq("client_id", session.clientId)
      .eq("is_visible_to_client", true)
      .order("starts_at", { ascending: true });
    events = (data ?? []) as typeof events;
  }

  return (
    <div>
      <PageHeader
        title="Mes rendez-vous"
        description="Consultez vos rendez-vous convenus avec le cabinet. Vous pouvez demander un report ou une annulation."
      />
      <ClientAppointmentsList events={events} />
    </div>
  );
}
