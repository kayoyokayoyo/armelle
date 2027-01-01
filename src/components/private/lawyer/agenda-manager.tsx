"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, Plus, XCircle } from "lucide-react";
import {
  createCalendarEventAction,
  updateCalendarEventStatusAction,
} from "@/app/espace-avocat/ops-actions";
import { DataTableToolbar } from "@/components/private/data-table-toolbar";
import {
  AppModal,
  EmptyBlock,
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  UnderlineTabs,
  formatDateFr,
  inputClass,
  selectClass,
  tableHeadClass,
  tableRowClass,
} from "@/components/private/ui";
import { ConfirmModal } from "@/design-system/components/primitives";
import { playFeedbackSound } from "@/components/private/feedback-sound";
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
  const [modalOpen, setModalOpen] = React.useState(false);
  const [cancelTarget, setCancelTarget] = React.useState<{
    id: string;
    title: string;
  } | null>(null);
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
    <div className="space-y-5">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}

      <Panel
        title="Événements planifiés"
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Planifier</span>
          </button>
        }
        contentClassName="p-0 sm:p-0"
      >
        <div className="px-4 pt-4 sm:px-6">
          <UnderlineTabs
            activeKey={view}
            onChange={setView}
            tabs={[
              { key: "liste", label: "Tous", count: events.length },
              { key: "jour", label: "Aujourd'hui" },
              { key: "semaine", label: "7 jours" },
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

        {filteredEvents.length === 0 ? (
          <div className="p-6">
            <EmptyBlock
              icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
              title="Aucun événement pour cette vue"
              action={
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="btn-primary"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Planifier un événement</span>
                </button>
              }
            />
          </div>
        ) : (
          <>
            {/* Vue liste mobile épurée */}
            <div className="divide-y divide-border-subtle md:hidden">
              {filteredEvents.map((ev) => {
                const statusTone =
                  ev.status === "cancelled"
                    ? "error"
                    : ev.status === "confirmed" || ev.status === "completed"
                    ? "success"
                    : "warning";
                return (
                  <Link
                    key={`m-${ev.id}`}
                    href={`/espace-avocat/agenda/${ev.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface active:bg-surface"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {ev.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-soft">
                        {formatDateFr(ev.starts_at, true)}
                        {ev.clients?.display_name
                          ? ` · ${ev.clients.display_name}`
                          : ""}
                      </p>
                    </div>
                    <StatusBadge
                      label={EVENT_STATUS_LABELS[ev.status]}
                      tone={statusTone}
                    />
                  </Link>
                );
              })}
            </div>

            {/* Vue tableau desktop */}
            <div className="hidden overflow-x-auto bg-white md:block">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className={tableHeadClass}>
                  <tr>
                    <th className="py-3.5 pl-6 pr-4 whitespace-nowrap">
                      Événement
                    </th>
                    <th className="py-3.5 pr-4 whitespace-nowrap">
                      Date & heure
                    </th>
                    <th className="py-3.5 pr-4 whitespace-nowrap">
                      Client / Dossier
                    </th>
                    <th className="py-3.5 pr-4 whitespace-nowrap">Statut</th>
                    <th className="py-3.5 pr-6 text-right whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((ev) => {
                    const statusTone =
                      ev.status === "cancelled"
                        ? "error"
                        : ev.status === "confirmed" || ev.status === "completed"
                        ? "success"
                        : "warning";
                    return (
                      <tr key={ev.id} className={tableRowClass}>
                        <td className="py-4 pl-6 pr-4">
                          <Link
                            href={`/espace-avocat/agenda/${ev.id}`}
                            className="font-semibold text-foreground transition-colors hover:text-action-500"
                          >
                            {ev.title}
                          </Link>
                          <p className="text-xs text-muted-soft">
                            {EVENT_TYPE_LABELS[ev.event_type]}
                          </p>
                        </td>
                        <td className="py-4 pr-4 text-xs text-muted whitespace-nowrap">
                          {formatDateFr(ev.starts_at, true)}
                        </td>
                        <td className="py-4 pr-4 text-xs">
                          <div className="font-medium text-foreground">
                            {ev.clients?.display_name ?? "—"}
                          </div>
                          {ev.legal_cases?.reference && (
                            <div className="font-mono text-action-500">
                              {ev.legal_cases.reference}
                            </div>
                          )}
                        </td>
                        <td className="py-4 pr-4 whitespace-nowrap">
                          <StatusBadge
                            label={EVENT_STATUS_LABELS[ev.status]}
                            tone={statusTone}
                          />
                        </td>
                        <td className="py-4 pr-6 text-right whitespace-nowrap">
                          {ev.status !== "cancelled" ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateCalendarEventStatusAction(
                                    ev.id,
                                    "completed"
                                  );
                                  playFeedbackSound("success");
                                  setFeedback({
                                    tone: "success",
                                    message: "Événement marqué comme terminé.",
                                  });
                                  router.refresh();
                                }}
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-3 text-xs font-medium text-emerald-900 transition-opacity hover:opacity-85 dark:border-[#10B981]/50 dark:bg-[#064E3B]/60 dark:text-[#A7F3D0] cursor-pointer"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Terminé</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setCancelTarget({ id: ev.id, title: ev.title })
                                }
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-red-300 bg-red-50 px-3 text-xs font-medium text-red-900 transition-opacity hover:opacity-85 dark:border-[#EF4444]/50 dark:bg-[#450A0A]/60 dark:text-[#FECACA] cursor-pointer"
                              >
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Annuler</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-soft">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Panel>

      <AppModal
        open={modalOpen}
        onClose={() => !busy && setModalOpen(false)}
        title="Planifier un événement"
        description="Renseignez les informations du rendez-vous ou de l'audience."
        size="lg"
      >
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
              setModalOpen(false);
              router.refresh();
            }
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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

          <label className="flex items-center gap-2 text-xs text-muted">
            <input
              type="checkbox"
              name="is_visible_to_client"
              className="h-4 w-4 rounded accent-action-500"
            />
            Visible par le client concerné
          </label>

          <div className="flex items-center justify-end gap-2.5 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={busy}
              className="btn-secondary"
            >
              Annuler
            </button>
            <LoadingButton
              type="submit"
              loading={busy}
              loadingText="Ajout…"
              variant="primary"
            >
              Ajouter à l&apos;agenda
            </LoadingButton>
          </div>
        </form>
      </AppModal>

      <ConfirmModal
        open={Boolean(cancelTarget)}
        onClose={() => !busy && setCancelTarget(null)}
        loading={busy}
        confirmVariant="danger"
        confirmLabel="Annuler l'événement"
        title="Annuler cet événement ?"
        description={
          cancelTarget
            ? `Voulez-vous vraiment annuler « ${cancelTarget.title} » ? Le client concerné en sera informé si l'événement est visible.`
            : ""
        }
        onConfirm={async () => {
          if (!cancelTarget) return;
          setBusy(true);
          await updateCalendarEventStatusAction(
            cancelTarget.id,
            "cancelled",
            "Annulé par l'avocat"
          );
          setBusy(false);
          setCancelTarget(null);
          playFeedbackSound("info");
          setFeedback({ tone: "success", message: "Événement annulé." });
          router.refresh();
        }}
      />
    </div>
  );
}
