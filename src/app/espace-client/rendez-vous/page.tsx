import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import {
  ClientAppointmentsList,
  type ClientAppointmentRow,
} from "@/components/private/client/client-appointments-list";

export const metadata = { title: "Mes rendez-vous" };

export default async function ClientAppointmentsPage() {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();

  let events: ClientAppointmentRow[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("calendar_events")
      .select(
        "id, title, event_type, status, mode, starts_at, ends_at, location, reschedule_requested_by_client"
      )
      .eq("client_id", session.clientId)
      .eq("is_visible_to_client", true)
      .order("starts_at", { ascending: true });
    events = (data ?? []) as ClientAppointmentRow[];
  }

  return (
    <div>
      <PageHeader
        eyebrow="Espace Client"
        title="Mes rendez-vous"
        description="Sélectionnez un rendez-vous pour consulter ses détails ou demander une modification."
      />
      <ClientAppointmentsList events={events} />
    </div>
  );
}
