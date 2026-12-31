import { notFound } from "next/navigation";
import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import {
  ClientAppointmentDetail,
  type ClientAppointmentDetailRow,
} from "@/components/private/client/client-appointment-detail";

export const metadata = { title: "Détail du rendez-vous" };

export default async function ClientAppointmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireClient();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data } = await supabase
    .from("calendar_events")
    .select(
      "id, title, event_type, status, mode, starts_at, ends_at, location, reschedule_requested_by_client, client_request_note"
    )
    .eq("id", id)
    .eq("client_id", session.clientId)
    .eq("is_visible_to_client", true)
    .maybeSingle();

  if (!data) notFound();

  const event = data as ClientAppointmentDetailRow;

  return (
    <div>
      <PageHeader
        eyebrow="Espace Client"
        title="Détail du rendez-vous"
        description="Consultez les informations de votre rendez-vous ou demandez une modification."
      />
      <ClientAppointmentDetail event={event} />
    </div>
  );
}
