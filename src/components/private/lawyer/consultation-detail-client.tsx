"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { updateConsultationAction } from "@/app/espace-avocat/ops-actions";
import {
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  formatDateFr,
  selectClass,
  textareaClass,
} from "@/components/private/ui";
import { playFeedbackSound } from "@/components/private/feedback-sound";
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
  const [status, setStatus] = React.useState<ConsultationStatus>(
    consultation.status
  );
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

  return (
    <div className="space-y-5">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Colonne gauche : Demande (sticky sur desktop) */}
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <Panel title="Détails de la demande">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-action-500">
                  {consultation.reference_id}
                </p>
                <h2 className="mt-1 truncate font-display text-lg font-bold text-foreground">
                  {consultation.requester_name}
                </h2>
              </div>
              <StatusBadge
                label={CONSULTATION_STATUS_LABELS[consultation.status].label}
                tone={CONSULTATION_STATUS_LABELS[consultation.status].tone}
              />
            </div>

            <dl className="mt-4 divide-y divide-border-subtle text-xs">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-soft">Email</dt>
                <dd className="min-w-0 truncate text-right">
                  <a
                    href={`mailto:${consultation.requester_email}`}
                    className="inline-flex items-center gap-1.5 font-medium text-action-500 hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{consultation.requester_email}</span>
                  </a>
                </dd>
              </div>
              {consultation.requester_phone && (
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-muted-soft">Téléphone</dt>
                  <dd className="text-right">
                    <a
                      href={`tel:${consultation.requester_phone}`}
                      className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-action-500"
                    >
                      <Phone className="h-3.5 w-3.5 text-muted-soft" aria-hidden="true" />
                      <span>{consultation.requester_phone}</span>
                    </a>
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-soft">Domaine</dt>
                <dd className="text-right font-medium text-foreground">
                  {consultation.domain_label}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-soft">Mode souhaité</dt>
                <dd className="text-right font-medium text-foreground">
                  {CONSULTATION_MODE_LABELS[consultation.preferred_mode]}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-soft">Reçue le</dt>
                <dd className="text-right font-medium text-foreground">
                  {formatDateFr(consultation.created_at)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-[var(--radius-md)] border border-border-subtle bg-surface p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-action-500">
                Exposé de la situation
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground">
                {consultation.situation_summary}
              </p>
            </div>
          </Panel>
        </div>

        {/* Colonne droite : Traitement & réponse */}
        <div className="lg:col-span-7">
          <Panel title="Traitement & réponse">
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">
                    Statut
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ConsultationStatus)}
                    className={selectClass}
                  >
                    {Object.entries(CONSULTATION_STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">
                    Modalité convenue
                  </label>
                  <select
                    value={agreedMode}
                    onChange={(e) =>
                      setAgreedMode(e.target.value as ConsultationMode)
                    }
                    className={selectClass}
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
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Honoraires (mention libre)
                </label>
                <textarea
                  value={feesNote}
                  onChange={(e) => setFeesNote(e.target.value)}
                  rows={2}
                  placeholder="Ex. : Consultation initiale fixée après examen du besoin."
                  className={textareaClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Réponse visible par le client
                </label>
                <textarea
                  value={publicResponse}
                  onChange={(e) => setPublicResponse(e.target.value)}
                  rows={3}
                  className={textareaClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Notes internes (privées)
                </label>
                <textarea
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  rows={3}
                  className={textareaClass}
                />
              </div>

              <div className="flex justify-end border-t border-border-subtle pt-4">
                <LoadingButton
                  type="button"
                  loading={busy}
                  loadingText="Enregistrement…"
                  variant="primary"
                  className="w-full sm:w-auto"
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
                    playFeedbackSound(res.ok ? "success" : "error");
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
      </div>
    </div>
  );
}
