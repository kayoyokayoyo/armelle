"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { requestAppointmentChangeAction } from "@/app/espace-client/actions";
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";
import {
  CONSULTATION_MODE_LABELS,
  EVENT_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  type CalendarEventStatus,
  type CalendarEventType,
  type ConsultationMode,
} from "@/types/private";

export function ClientAppointmentsList({
  events,
}: {
  events: Array<{
    id: string;
    title: string;
    event_type: CalendarEventType;
    status: CalendarEventStatus;
    mode: ConsultationMode | null;
    starts_at: string;
    ends_at: string;
    location: string | null;
    reschedule_requested_by_client: boolean;
  }>;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [noteById, setNoteById] = React.useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}
      {events.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
          Aucun rendez-vous convenu pour le moment.
        </p>
      ) : (
        events.map((ev) => (
          <div key={ev.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-navy-950">{ev.title}</p>
                <p className="text-xs text-slate-500">
                  {EVENT_TYPE_LABELS[ev.event_type]} · {formatDateFr(ev.starts_at, true)}
                  {ev.mode ? ` · ${CONSULTATION_MODE_LABELS[ev.mode]}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={EVENT_STATUS_LABELS[ev.status]} tone={ev.status === "cancelled" ? "error" : "info"} />
                {ev.reschedule_requested_by_client && (
                  <StatusBadge label="Demande transmise" tone="warning" />
                )}
              </div>
            </div>
            {ev.status !== "cancelled" && !ev.reschedule_requested_by_client && (
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={noteById[ev.id] ?? ""}
                  onChange={(e) => setNoteById((prev) => ({ ...prev, [ev.id]: e.target.value }))}
                  placeholder="Demander un report ou une annulation (motif)..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const res = await requestAppointmentChangeAction(ev.id, noteById[ev.id] ?? "");
                    setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
                    if (res.ok) router.refresh();
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-navy-950 hover:bg-slate-50"
                >
                  Demander une modification
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
