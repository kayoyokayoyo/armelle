"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, XCircle } from "lucide-react";
import {
  createCalendarEventAction,
  updateCalendarEventStatusAction,
} from "@/app/espace-avocat/ops-actions";
import { DataTableToolbar } from "@/components/private/data-table-toolbar";
import {
  EmptyBlock,
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  UnderlineTabs,
  formatDateFr,
  inputClass,
  selectClass,
} from "@/components/private/ui";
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
  const [view, setView] = React.useState<"liste" | "jour" | "semaine" | "mois">(
    "liste"
  );
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const filteredEvents = React.useMemo(() => {
    const now = new Date();
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      const d = new Date(ev.starts_at);
      if (view === "jour" && d.toDateString() !== now.toDateString()) {
        return false;
      }
      if (view === "semaine") {
        const diff = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        if (diff < -1 || diff > 7) return false;
      }
      if (
        view === "mois" &&
        (d.getMonth() !== now.getMonth() ||
          d.getFullYear() !== now.getFullYear())
      ) {
        return false;
      }
      if (typeFilter && ev.event_type !== typeFilter) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        (ev.clients?.display_name ?? "").toLowerCase().includes(q) ||
        (ev.legal_cases?.reference ?? "").toLowerCase().includes(q)
      );
    });
  }, [events, view, search, typeFilter]);

  return (
    <div className="space-y-6">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}

      <Panel title="Planifier un événement">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            setBusy(true);
            setFeedback(null);
            const res = await createCalendarEventAction(new FormData(form));
            setBusy(false);
            setFeedback({
              tone: res.ok ? "success" : "error",
              message: res.message,
            });
            if (res.ok) {
              form.reset();
              router.refresh();
            }
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <input
              name="title"
              required
              placeholder="Intitulé de l'événement *"
              className={`${inputClass} sm:col-span-2`}
            />
            <select name="event_type" className={selectClass}>
              {Object.entries(EVENT_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select name="mode" className={selectClass}>
              {Object.entries(CONSULTATION_MODE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <input
              name="starts_at"
              type="datetime-local"
              required
              className={inputClass}
            />
            <input
              name="ends_at"
              type="datetime-local"
              className={inputClass}
            />
            <select name="client_id" className={selectClass}>
              <option value="">Sans client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.display_name}
                </option>
              ))}
            </select>
            <select name="case_id" className={selectClass}>
              <option value="">Sans dossier</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.reference}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4EAF1] pt-4">
            <label className="flex items-center gap-2 text-xs text-[#4A5A6B]">
              <input
                type="checkbox"
                name="is_visible_to_client"
                className="h-4 w-4 rounded border-[#CFD9E4] text-[#2E68A6] focus:ring-[#2E68A6]"
              />
              Visible par le client concerné
            </label>
            <LoadingButton
              type="submit"
              loading={busy}
              loadingText="Ajout…"
              className="btn-primary"
            >
              Ajouter à l&apos;agenda
            </LoadingButton>
          </div>
        </form>
      </Panel>

      <Panel contentClassName="p-0 sm:p-0">
        <div className="px-5 pt-4 sm:px-6">
          <UnderlineTabs
            activeKey={view}
            onChange={setView}
            tabs={[
              { key: "liste", label: "Tous", count: events.length },
              { key: "jour", label: "Aujourd'hui" },
              { key: "semaine", label: "7 prochains jours" },
              { key: "mois", label: "Ce mois" },
            ]}
          />
        </div>

        <DataTableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Rechercher par intitulé, client ou dossier…"
          resultCount={filteredEvents.length}
          resultLabel="événement"
          onReset={() => {
            setSearch("");
            setTypeFilter("");
            setView("liste");
          }}
          filters={[
            {
              key: "type",
              label: "Type d'événement",
              value: typeFilter,
              onChange: setTypeFilter,
              placeholder: "Tous les types",
              options: Object.entries(EVENT_TYPE_LABELS).map(([k, v]) => ({
                value: k,
                label: v,
              })),
            },
          ]}
        />

        <div className="p-5 sm:p-6">
          {filteredEvents.length === 0 ? (
            <EmptyBlock
              icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
              title="Aucun événement pour cette vue"
              description="Planifiez un rendez-vous ou ajustez vos filtres."
            />
          ) : (
            <div className="space-y-3">
              {filteredEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col gap-3 rounded-xl border border-[#E4EAF1] bg-white p-4 transition-colors hover:border-[#CFD9E4] hover:bg-[#F8FAFC] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF4FB] text-[#2E68A6]">
                      <Calendar className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-[#18293A]">
                          {ev.title}
                        </p>
                        <StatusBadge
                          label={EVENT_TYPE_LABELS[ev.event_type]}
                          tone="info"
                        />
                        <StatusBadge
                          label={EVENT_STATUS_LABELS[ev.status]}
                          tone={
                            ev.status === "cancelled"
                              ? "error"
                              : ev.status === "confirmed" ||
                                ev.status === "completed"
                              ? "success"
                              : "warning"
                          }
                        />
                        {ev.reschedule_requested_by_client && (
                          <StatusBadge
                            label="Report demandé"
                            tone="warning"
                          />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {formatDateFr(ev.starts_at, true)} →{" "}
                        {formatDateFr(ev.ends_at, true)}
                        {ev.clients?.display_name
                          ? ` · ${ev.clients.display_name}`
                          : ""}
                        {ev.legal_cases?.reference
                          ? ` · ${ev.legal_cases.reference}`
                          : ""}
                      </p>
                      {ev.client_request_note && (
                        <p className="mt-1 text-xs text-[#9A5B13]">
                          Note client : {ev.client_request_note}
                        </p>
                      )}
                    </div>
                  </div>
                  {ev.status !== "cancelled" && (
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateCalendarEventStatusAction(
                            ev.id,
                            "completed"
                          );
                          router.refresh();
                        }}
                        className="btn-secondary"
                      >
                        <CheckCircle2
                          className="h-4 w-4 text-[#0F7652]"
                          aria-hidden="true"
                        />
                        <span>Terminé</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateCalendarEventStatusAction(
                            ev.id,
                            "cancelled",
                            "Annulé par l'avocat"
                          );
                          router.refresh();
                        }}
                        className="btn-secondary"
                      >
                        <XCircle
                          className="h-4 w-4 text-[#B42318]"
                          aria-hidden="true"
                        />
                        <span>Annuler</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
