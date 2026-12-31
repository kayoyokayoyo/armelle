"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, Video } from "lucide-react";
import { requestAppointmentChangeAction } from "@/app/espace-client/actions";
import {
  FeedbackBanner,
  LoadingButton,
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

export type ClientAppointmentDetailRow = {
  id: string;
  title: string;
  event_type: CalendarEventType;
  status: CalendarEventStatus;
  mode: ConsultationMode | null;
  starts_at: string;
  ends_at: string;
  location: string | null;
  reschedule_requested_by_client: boolean;
  client_request_note: string | null;
};

export function ClientAppointmentDetail({
  event,
}: {
  event: ClientAppointmentDetailRow;
}) {
  const router = useRouter();
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/espace-client/rendez-vous"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-action-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retour à mes rendez-vous</span>
        </Link>
      </div>

      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-action-600">
              {EVENT_TYPE_LABELS[event.event_type]}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-foreground">
              {event.title}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              label={EVENT_STATUS_LABELS[event.status]}
              tone={event.status === "cancelled" ? "error" : "info"}
            />
            {event.reschedule_requested_by_client && (
              <StatusBadge label="Demande transmise" tone="warning" />
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-border-subtle pt-4 sm:grid-cols-3">
          <div className="flex items-start gap-2.5">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-action-600" aria-hidden="true" />
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted-soft">
                Date & heure
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                {formatDateFr(event.starts_at, true)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Video className="mt-0.5 h-4 w-4 shrink-0 text-action-600" aria-hidden="true" />
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted-soft">
                Modalité
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                {event.mode ? CONSULTATION_MODE_LABELS[event.mode] : "À préciser"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-action-600" aria-hidden="true" />
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted-soft">
                Lieu
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                {event.location || "Cabinet KMA Légal, Kolwezi"}
              </p>
            </div>
          </div>
        </div>

        {event.reschedule_requested_by_client && event.client_request_note && (
          <div className="mt-5 rounded-xl border border-warning-border bg-warning-bg p-4">
            <p className="text-xs font-semibold text-warning">
              Votre demande de modification en cours
            </p>
            <p className="mt-1 text-sm text-foreground">{event.client_request_note}</p>
          </div>
        )}
      </Panel>

      {event.status !== "cancelled" && !event.reschedule_requested_by_client && (
        <Panel title="Demander un report ou une annulation">
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              setBusy(true);
              setFeedback(null);
              const res = await requestAppointmentChangeAction(event.id, note);
              setBusy(false);
              setFeedback({
                tone: res.ok ? "success" : "error",
                message: res.message,
              });
              if (res.ok) {
                setNote("");
                router.refresh();
              }
            }}
          >
            <div>
              <label
                htmlFor="rdv-change-note"
                className="block text-xs font-semibold text-foreground"
              >
                Motif de la demande
              </label>
              <textarea
                id="rdv-change-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                required
                minLength={5}
                placeholder="Indiquez brièvement le motif du report ou de l'annulation..."
                className="mt-1.5 w-full rounded-md border border-border-strong bg-white px-3 py-2 text-sm text-foreground placeholder:text-muted-soft focus:border-action-500 focus:outline-none"
              />
            </div>
            <LoadingButton
              type="submit"
              loading={busy}
              loadingText="Envoi…"
              className="btn-primary"
            >
              Envoyer la demande
            </LoadingButton>
          </form>
        </Panel>
      )}
    </div>
  );
}
