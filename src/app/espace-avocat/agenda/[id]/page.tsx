import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, User } from "lucide-react";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  PageHeader,
  Panel,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";
import {
  CONSULTATION_MODE_LABELS,
  EVENT_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  type CalendarEventStatus,
  type CalendarEventType,
  type ConsultationMode,
} from "@/types/private";

export const metadata = { title: "Détail du rendez-vous" };

export default async function LawyerAgendaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireLawyer();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data: ev } = await supabase
    .from("calendar_events")
    .select(
      "id, title, event_type, status, mode, starts_at, ends_at, location, is_visible_to_client, reschedule_requested_by_client, client_request_note, clients(id, display_name), legal_cases(id, reference, title)"
    )
    .eq("id", id)
    .maybeSingle();

  if (!ev) notFound();

  const clientRel = ev.clients as unknown as {
    id: string;
    display_name: string;
  } | null;
  const caseRel = ev.legal_cases as unknown as {
    id: string;
    reference: string;
    title: string;
  } | null;

  const statusTone =
    ev.status === "cancelled"
      ? "error"
      : ev.status === "confirmed" || ev.status === "completed"
      ? "success"
      : "warning";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={EVENT_TYPE_LABELS[ev.event_type as CalendarEventType]}
        title={ev.title}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              label={EVENT_STATUS_LABELS[ev.status as CalendarEventStatus]}
              tone={statusTone}
            />
            <Link href="/espace-avocat/agenda" className="btn-secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Rendez-vous</span>
            </Link>
          </div>
        }
      />

      <Panel title="Informations du rendez-vous">
        <dl className="divide-y divide-border-subtle">
          <div className="flex flex-col gap-0.5 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <dt className="text-xs font-medium text-muted-soft">Date & heure</dt>
            <dd className="flex items-center gap-1.5 text-sm font-semibold text-foreground sm:justify-end">
              <Calendar className="h-3.5 w-3.5 text-action-500" aria-hidden="true" />
              <span>
                {formatDateFr(ev.starts_at, true)}
                {ev.ends_at ? ` → ${formatDateFr(ev.ends_at, true)}` : ""}
              </span>
            </dd>
          </div>

          <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <dt className="text-xs font-medium text-muted-soft">Modalité</dt>
            <dd className="text-sm font-medium text-foreground sm:text-right">
              {ev.mode
                ? CONSULTATION_MODE_LABELS[ev.mode as ConsultationMode]
                : "Non précisée"}
            </dd>
          </div>

          <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <dt className="text-xs font-medium text-muted-soft">Lieu</dt>
            <dd className="flex items-center gap-1.5 text-sm text-foreground sm:justify-end">
              <MapPin className="h-3.5 w-3.5 text-muted-soft" aria-hidden="true" />
              <span>{ev.location || "Cabinet"}</span>
            </dd>
          </div>

          <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <dt className="text-xs font-medium text-muted-soft">Client</dt>
            <dd className="text-sm sm:text-right">
              {clientRel ? (
                <Link
                  href={`/espace-avocat/clients/${clientRel.id}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-action-500 hover:underline"
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{clientRel.display_name}</span>
                </Link>
              ) : (
                <span className="text-muted-soft">Aucun client associé</span>
              )}
            </dd>
          </div>

          <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <dt className="text-xs font-medium text-muted-soft">Dossier lié</dt>
            <dd className="text-sm sm:text-right">
              {caseRel ? (
                <Link
                  href={`/espace-avocat/dossiers/${caseRel.id}`}
                  className="font-semibold text-action-500 hover:underline"
                >
                  <span className="font-mono">{caseRel.reference}</span> —{" "}
                  {caseRel.title}
                </Link>
              ) : (
                <span className="text-muted-soft">Aucun dossier lié</span>
              )}
            </dd>
          </div>

          <div className="flex flex-col gap-0.5 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <dt className="text-xs font-medium text-muted-soft">
              Visibilité client
            </dt>
            <dd>
              <StatusBadge
                label={ev.is_visible_to_client ? "Visible client" : "Interne"}
                tone={ev.is_visible_to_client ? "info" : "neutral"}
              />
            </dd>
          </div>
        </dl>

        {(ev.reschedule_requested_by_client || ev.client_request_note) && (
          <div className="mt-4 rounded-[var(--radius-md)] border border-amber-300 bg-amber-50 p-3.5 dark:border-[#F59E0B]/40 dark:bg-[#451A03]/45">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-900 dark:text-[#FDE68A]">
              {ev.reschedule_requested_by_client
                ? "Demande de report du client"
                : "Note du client"}
            </p>
            <p className="mt-1 text-sm text-foreground dark:text-[#E2E8F0]">
              {ev.client_request_note || "Le client souhaite reporter ce rendez-vous."}
            </p>
          </div>
        )}
      </Panel>
    </div>
  );
}
