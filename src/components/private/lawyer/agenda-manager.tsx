"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  createCalendarEventAction,
  updateCalendarEventStatusAction,
} from "@/app/espace-avocat/ops-actions";
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";
import {
  CONSULTATION_MODE_LABELS,
  EVENT_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  type CalendarEventStatus,
  type CalendarEventType,
  type ConsultationMode,
} from "@/types/private";

export function AgendaManager({
  events,
  clients,
  cases,
}: {
  events: Array<{
    id: string;
    title: string;
    event_type: CalendarEventType;
    status: CalendarEventStatus;
    starts_at: string;
    ends_at: string;
    location: string | null;
    mode: ConsultationMode | null;
    is_visible_to_client: boolean;
    reschedule_requested_by_client: boolean;
    client_request_note: string | null;
    clients: { display_name: string } | null;
    legal_cases: { reference: string } | null;
  }>;
  clients: Array<{ id: string; display_name: string }>;
  cases: Array<{ id: string; reference: string; title: string }>;
}) {
  const router = useRouter();
  const [view, setView] = React.useState<"liste" | "jour" | "semaine" | "mois">("liste");
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);

  const filteredEvents = React.useMemo(() => {
    const now = new Date();
    return events.filter((ev) => {
      const d = new Date(ev.starts_at);
      if (view === "jour") {
        return d.toDateString() === now.toDateString();
      }
      if (view === "semaine") {
        const diff = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        return diff >= -1 && diff <= 7;
      }
      if (view === "mois") {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [events, view]);

  return (
    <div className="space-y-6">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const res = await createCalendarEventAction(new FormData(e.currentTarget));
          setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
          if (res.ok) {
            e.currentTarget.reset();
            router.refresh();
          }
        }}
        className="space-y-3 rounded-xl border border-slate-200 bg-white p-5"
      >
        <h2 className="text-sm font-semibold text-navy-950">Planifier un événement privé</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input name="title" required placeholder="Intitulé *" className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
          <select name="event_type" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            {Object.entries(EVENT_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select name="mode" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            {Object.entries(CONSULTATION_MODE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <input name="starts_at" type="datetime-local" required className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input name="ends_at" type="datetime-local" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select name="client_id" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Sans client</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.display_name}</option>)}
          </select>
          <select name="case_id" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Sans dossier</option>
            {cases.map((c) => <option key={c.id} value={c.id}>{c.reference}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input type="checkbox" name="is_visible_to_client" /> Rendez-vous visible par le client concerné
          </label>
          <button type="submit" className="rounded-xl bg-gold-500 px-4 py-2 text-xs font-semibold text-white">
            Ajouter à l&apos;agenda
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        {(["liste", "jour", "semaine", "mois"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold capitalize ${
              view === v ? "border-navy-950 bg-navy-950 text-white" : "border-slate-300 bg-white text-navy-950"
            }`}
          >
            Vue {v}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filteredEvents.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
            Aucun événement pour cette vue.
          </p>
        ) : (
          filteredEvents.map((ev) => (
            <div key={ev.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-navy-950">{ev.title}</p>
                  <StatusBadge label={EVENT_TYPE_LABELS[ev.event_type]} tone="info" />
                  <StatusBadge
                    label={EVENT_STATUS_LABELS[ev.status]}
                    tone={ev.status === "cancelled" ? "error" : ev.status === "confirmed" ? "success" : "warning"}
                  />
                  {ev.reschedule_requested_by_client && (
                    <StatusBadge label="Report demandé par le client" tone="warning" />
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDateFr(ev.starts_at, true)} → {formatDateFr(ev.ends_at, true)}
                  {ev.clients?.display_name ? ` · ${ev.clients.display_name}` : ""}
                  {ev.legal_cases?.reference ? ` · ${ev.legal_cases.reference}` : ""}
                </p>
                {ev.client_request_note && (
                  <p className="mt-1 text-xs text-[#9a5b13]">Note client : {ev.client_request_note}</p>
                )}
              </div>
              {ev.status !== "cancelled" && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await updateCalendarEventStatusAction(ev.id, "completed");
                      router.refresh();
                    }}
                    className="rounded-xl border border-[#b7dccb] bg-[#eef7f3] px-2.5 py-1 text-xs font-semibold text-[#1b6b4b]"
                  >
                    Terminé
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateCalendarEventStatusAction(ev.id, "cancelled", "Annulé par l'avocat");
                      router.refresh();
                    }}
                    className="rounded-xl border border-[#ecc1c1] bg-[#fdf0f0] px-2.5 py-1 text-xs font-semibold text-[#a12626]"
                  >
                    Annuler
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
