"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { updateConsultationAction } from "@/app/espace-avocat/ops-actions";
import {
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";
import {
  CONSULTATION_MODE_LABELS,
  CONSULTATION_STATUS_LABELS,
  type ConsultationMode,
  type ConsultationStatus,
} from "@/types/private";

export type ConsultationDetailRow = {
  id: string;
  reference_id: string;
  requester_name: string;
  requester_email: string;
  requester_phone: string | null;
  domain_label: string;
  request_type: string;
  situation_summary: string;
  preferred_mode: ConsultationMode;
  status: ConsultationStatus;
  fees_note: string | null;
  agreed_mode: ConsultationMode | null;
  lawyer_response_public: string | null;
  internal_notes: string | null;
  created_at: string;
};

export function ConsultationDetailClient({
  consultation,
}: {
  consultation: ConsultationDetailRow;
}) {
  const router = useRouter();
  const [status, setStatus] = React.useState<ConsultationStatus>(consultation.status);
  const [feesNote, setFeesNote] = React.useState(consultation.fees_note ?? "");
  const [agreedMode, setAgreedMode] = React.useState<ConsultationMode>(
    consultation.agreed_mode ?? consultation.preferred_mode ?? "tbd"
  );
  const [publicResponse, setPublicResponse] = React.useState(
    consultation.lawyer_response_public ?? ""
  );
  const [internalNotes, setInternalNotes] = React.useState(
    consultation.internal_notes ?? ""
  );
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);

  const fieldClass =
    "mt-1.5 w-full rounded-md border border-border-strong bg-white px-3 py-2 text-sm text-foreground placeholder:text-muted-soft focus:border-action-500 focus:outline-none";

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/espace-avocat/consultations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-action-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retour à la liste des consultations</span>
        </Link>
      </div>

      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-bold tracking-wider text-action-600">
              {consultation.reference_id}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-foreground">
              {consultation.requester_name}
            </h2>
          </div>
          <StatusBadge
            label={CONSULTATION_STATUS_LABELS[consultation.status].label}
            tone={CONSULTATION_STATUS_LABELS[consultation.status].tone}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted">
          <a
            href={`mailto:${consultation.requester_email}`}
            className="inline-flex items-center gap-1.5 hover:text-action-600 hover:underline"
          >
            <Mail className="h-3.5 w-3.5 text-muted-soft" aria-hidden="true" />
            <span>{consultation.requester_email}</span>
          </a>
          {consultation.requester_phone && (
            <a
              href={`tel:${consultation.requester_phone}`}
              className="inline-flex items-center gap-1.5 hover:text-action-600 hover:underline"
            >
              <Phone className="h-3.5 w-3.5 text-muted-soft" aria-hidden="true" />
              <span>{consultation.requester_phone}</span>
            </a>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-border-subtle pt-3 text-xs text-muted-soft">
          <span>
            Domaine : <strong className="text-foreground">{consultation.domain_label}</strong>
          </span>
          <span>
            Mode souhaité :{" "}
            <strong className="text-foreground">
              {CONSULTATION_MODE_LABELS[consultation.preferred_mode]}
            </strong>
          </span>
          <span>
            Reçue le : <strong className="text-foreground">{formatDateFr(consultation.created_at)}</strong>
          </span>
        </div>

        <div className="mt-5 rounded-xl border border-border-subtle bg-surface p-4">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-muted-soft">
            Exposé de la situation
          </p>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground">
            {consultation.situation_summary}
          </p>
        </div>
      </Panel>

      <Panel title="Traitement & réponse">
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-foreground">
                Statut
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ConsultationStatus)}
                className={fieldClass}
              >
                {Object.entries(CONSULTATION_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground">
                Modalité convenue
              </label>
              <select
                value={agreedMode}
                onChange={(e) => setAgreedMode(e.target.value as ConsultationMode)}
                className={fieldClass}
              >
                {Object.entries(CONSULTATION_MODE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground">
              Honoraires (mention libre)
            </label>
            <textarea
              value={feesNote}
              onChange={(e) => setFeesNote(e.target.value)}
              rows={2}
              placeholder="Ex. : Consultation initiale fixée après examen du besoin."
              className={fieldClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground">
              Réponse visible par le client
            </label>
            <textarea
              value={publicResponse}
              onChange={(e) => setPublicResponse(e.target.value)}
              rows={3}
              className={fieldClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground">
              Notes internes (privées)
            </label>
            <textarea
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              rows={3}
              className={fieldClass}
            />
          </div>

          <div className="pt-1">
            <LoadingButton
              type="button"
              loading={busy}
              loadingText="Enregistrement…"
              className="btn-primary"
              onClick={async () => {
                setBusy(true);
                const res = await updateConsultationAction(consultation.id, {
                  status,
                  feesNote,
                  agreedMode,
                  lawyerResponsePublic: publicResponse,
                  internalNotes,
                });
                setBusy(false);
                setFeedback({
                  tone: res.ok ? "success" : "error",
                  message: res.message,
                });
                if (res.ok) router.refresh();
              }}
            >
              Enregistrer
            </LoadingButton>
          </div>
        </div>
      </Panel>
    </div>
  );
}
