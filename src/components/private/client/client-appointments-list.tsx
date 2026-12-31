"use client";

import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { EmptyBlock, Panel, StatusBadge, formatDateFr } from "@/components/private/ui";
import {
  CONSULTATION_MODE_LABELS,
  EVENT_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  type CalendarEventStatus,
  type CalendarEventType,
  type ConsultationMode,
} from "@/types/private";

export type ClientAppointmentRow = {
  id: string;
  title: string;
  event_type: CalendarEventType;
  status: CalendarEventStatus;
  mode: ConsultationMode | null;
  starts_at: string;
  ends_at: string;
  location: string | null;
  reschedule_requested_by_client: boolean;
};

export function ClientAppointmentsList({
  events,
}: {
  events: ClientAppointmentRow[];
}) {
  return (
    <Panel>
      {events.length === 0 ? (
        <EmptyBlock
          icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
          title="Aucun rendez-vous"
          description="Vos rendez-vous convenus avec le cabinet apparaîtront ici."
        />
      ) : (
        <div className="divide-y divide-border-subtle">
          {events.map((ev) => (
            <Link
              key={ev.id}
              href={`/espace-client/rendez-vous/${ev.id}`}
              className="group flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-action-600">
                  {ev.title}
                </p>
                <p className="mt-0.5 text-xs text-muted-soft">
                  {EVENT_TYPE_LABELS[ev.event_type]} · {formatDateFr(ev.starts_at, true)}
                  {ev.mode ? ` · ${CONSULTATION_MODE_LABELS[ev.mode]}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={EVENT_STATUS_LABELS[ev.status]}
                  tone={ev.status === "cancelled" ? "error" : "info"}
                />
                {ev.reschedule_requested_by_client && (
                  <StatusBadge label="Demande transmise" tone="warning" />
                )}
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-action-600">
                  <span>Détails</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Panel>
  );
}
