import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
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
    <div className="space-y-6">
      <PageHeader
        eyebrow="Espace Client"
        title={event.title}
        actions={
          <Link href="/espace-client/rendez-vous" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Rendez-vous</span>
          </Link>
        }
      />
      <ClientAppointmentDetail event={event} />
    </div>
  );
}
