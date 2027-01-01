"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  addCaseEventAction,
  addCaseNoteAction,
  addCasePartyAction,
  updateCaseClientSummaryAction,
  updateCaseStatusAction,
  updateCaseStepAction,
} from "@/app/espace-avocat/actions";
import {
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  UnderlineTabs,
  formatDateFr,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/private/ui";
import { playFeedbackSound } from "@/components/private/feedback-sound";
import { CASE_STATUS_LABELS, type CaseStatusValue } from "@/types/private";

export function CaseDetailClient({
  caseRecord,
  workflowSteps,
  parties,
  events,
  notes,
  statusHistory,
}: {
  caseRecord: {
    id: string;
    status: CaseStatusValue;
    current_step_id: string | null;
    client_summary: string | null;
    is_visible_to_client: boolean;
  };
  workflowSteps: Array<{ id: string; label: string; sort_order: number }>;
  parties: Array<{
    id: string;
    party_role: string;
    full_name: string;
    organization: string | null;
    is_visible_to_client: boolean;
  }>;
  events: Array<{
    id: string;
    title: string;
    description: string | null;
    event_date: string;
    is_visible_to_client: boolean;
  }>;
  notes: Array<{
    id: string;
    title: string | null;
    content: string;
    created_at: string;
  }>;
  statusHistory: Array<{
    id: string;
    from_status: string | null;
    to_status: string;
    reason: string | null;
    changed_at: string;
  }>;
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<
    "pilotage" | "parties" | "evenements" | "notes" | "historique"
  >("pilotage");
  const [status, setStatus] = React.useState<CaseStatusValue>(caseRecord.status);
  const [statusReason, setStatusReason] = React.useState("");
  const [publishStatus, setPublishStatus] = React.useState(true);
  const [stepId, setStepId] = React.useState(caseRecord.current_step_id ?? "");
  const [stepNote, setStepNote] = React.useState("");
  const [clientSummary, setClientSummary] = React.useState(
    caseRecord.client_summary ?? ""
  );
  const [visibleToClient, setVisibleToClient] = React.useState(
    caseRecord.is_visible_to_client
  );
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function runAction(fn: () => Promise<{ ok: boolean; message: string }>) {
    setBusy(true);
    setFeedback(null);
    const res = await fn();
    setBusy(false);
    playFeedbackSound(res.ok ? "success" : "error");
    setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-5">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}

      <Panel contentClassName="p-0 sm:p-0">
        <div className="px-5 pt-4 sm:px-6">
          <UnderlineTabs
            activeKey={tab}
            onChange={setTab}
            tabs={[
              { key: "pilotage", label: "Statut & Workflow" },
              { key: "parties", label: "Parties", count: parties.length },
              { key: "evenements", label: "Événements", count: events.length },
              { key: "notes", label: "Notes internes", count: notes.length },
              { key: "historique", label: "Historique" },
            ]}
          />
        </div>

        <div className="p-5 sm:p-6">
          {tab === "pilotage" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="space-y-3.5 rounded-[var(--radius-md)] border border-border-subtle bg-surface p-4 dark:border-[#223644] dark:bg-[#111E25] sm:p-5">
                <h3 className="font-display text-sm font-bold text-foreground">
                  Statut général du dossier
                </h3>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CaseStatusValue)}
                  className={selectClass}
                >
                  {Object.entries(CASE_STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
                <textarea
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  rows={2}
                  placeholder="Motif du changement (obligatoire pour réouverture)"
                  className={textareaClass}
                />
                <label className="flex items-center gap-2 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={publishStatus}
                    onChange={(e) => setPublishStatus(e.target.checked)}
                    className="h-4 w-4 rounded border-border-strong text-action-500 focus:ring-action-500"
                  />
                  Notifier et publier ce changement au client
                </label>
                <LoadingButton
                  type="button"
                  loading={busy}
                  loadingText="Mise à jour…"
                  onClick={() =>
                    runAction(() =>
                      updateCaseStatusAction(
                        caseRecord.id,
                        status,
                        statusReason,
                        publishStatus
                      )
                    )
                  }
                  className="btn-primary"
                >
                  Mettre à jour le statut
                </LoadingButton>
              </div>

              <div className="space-y-3.5 rounded-[var(--radius-md)] border border-border-subtle bg-surface p-4 dark:border-[#223644] dark:bg-[#111E25] sm:p-5">
                <h3 className="font-display text-sm font-bold text-foreground">
                  Étape opérationnelle (Workflow)
                </h3>
                {workflowSteps.length === 0 ? (
                  <p className="text-xs text-muted-soft">
                    Aucun workflow associé à ce type de dossier.
                  </p>
                ) : (
                  <>
                    <select
                      value={stepId}
                      onChange={(e) => setStepId(e.target.value)}
                      className={selectClass}
                    >
                      <option value="">Sélectionner une étape</option>
                      {workflowSteps.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.sort_order}. {s.label}
                        </option>
                      ))}
                    </select>
                    <input
                      value={stepNote}
                      onChange={(e) => setStepNote(e.target.value)}
                      placeholder="Note de transition (optionnel)"
                      className={inputClass}
                    />
                    <LoadingButton
                      type="button"
                      loading={busy}
                      disabled={!stepId}
                      loadingText="Validation…"
                      onClick={() =>
                        runAction(() =>
                          updateCaseStepAction(
                            caseRecord.id,
                            stepId,
                            stepNote,
                            true
                          )
                        )
                      }
                      className="btn-brand"
                    >
                      Valider l&apos;étape
                    </LoadingButton>
                  </>
                )}
              </div>

              <div className="space-y-3.5 rounded-[var(--radius-md)] border border-border-subtle bg-surface p-4 dark:border-[#223644] dark:bg-[#111E25] sm:p-5 lg:col-span-2">
                <h3 className="font-display text-sm font-bold text-foreground">
                  Informations publiées au client
                </h3>
                <textarea
                  value={clientSummary}
                  onChange={(e) => setClientSummary(e.target.value)}
                  rows={3}
                  placeholder="Synthèse claire et autorisée visible depuis l'espace client…"
                  className={textareaClass}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-xs text-muted">
                    <input
                      type="checkbox"
                      checked={visibleToClient}
                      onChange={(e) => setVisibleToClient(e.target.checked)}
                      className="h-4 w-4 rounded border-border-strong text-action-500 focus:ring-action-500"
                    />
                    Dossier visible dans l&apos;espace client
                  </label>
                  <LoadingButton
                    type="button"
                    loading={busy}
                    loadingText="Enregistrement…"
                    onClick={() =>
                      runAction(() =>
                        updateCaseClientSummaryAction(
                          caseRecord.id,
                          clientSummary,
                          visibleToClient
                        )
                      )
                    }
                    className="btn-primary"
                  >
                    Enregistrer la synthèse
                  </LoadingButton>
                </div>
              </div>
            </div>
          )}

          {tab === "parties" && (
            <div className="space-y-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  await runAction(() => addCasePartyAction(caseRecord.id, fd));
                  form.reset();
                }}
                className="grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-border-subtle bg-surface p-4 dark:border-[#223644] dark:bg-[#111E25] sm:grid-cols-4"
              >
                <input
                  name="full_name"
                  required
                  placeholder="Nom complet / Société"
                  className={inputClass}
                />
                <input
                  name="party_role"
                  required
                  placeholder="Qualité (Partie adverse, etc.)"
                  className={inputClass}
                />
                <input
                  name="organization"
                  placeholder="Organisation"
                  className={inputClass}
                />
                <LoadingButton
                  type="submit"
                  loading={busy}
                  loadingText="Ajout…"
                  className="btn-primary w-full"
                >
                  Ajouter
                </LoadingButton>
              </form>
              {parties.length === 0 ? (
                <p className="text-xs text-muted-soft">
                  Aucune partie enregistrée pour ce dossier.
                </p>
              ) : (
                <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle">
                  {parties.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-foreground">
                          {p.full_name}
                        </p>
                        <p className="text-xs text-muted-soft">
                          {p.party_role}
                          {p.organization ? ` · ${p.organization}` : ""}
                        </p>
                      </div>
                      <StatusBadge
                        label={
                          p.is_visible_to_client ? "Visible client" : "Interne"
                        }
                        tone={p.is_visible_to_client ? "info" : "neutral"}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "evenements" && (
            <div className="space-y-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  await runAction(() => addCaseEventAction(caseRecord.id, fd));
                  form.reset();
                }}
                className="space-y-3 rounded-[var(--radius-md)] border border-border-subtle bg-surface p-4 dark:border-[#223644] dark:bg-[#111E25]"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    name="title"
                    required
                    placeholder="Titre de l'événement"
                    className={inputClass}
                  />
                  <input
                    name="event_date"
                    type="datetime-local"
                    className={inputClass}
                  />
                </div>
                <textarea
                  name="description"
                  rows={2}
                  placeholder="Détails"
                  className={textareaClass}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-xs text-muted">
                    <input
                      type="checkbox"
                      name="is_visible_to_client"
                      className="h-4 w-4 rounded border-border-strong text-action-500 focus:ring-action-500"
                    />
                    Publier au client
                  </label>
                  <LoadingButton
                    type="submit"
                    loading={busy}
                    loadingText="Ajout…"
                    className="btn-primary"
                  >
                    Ajouter l&apos;événement
                  </LoadingButton>
                </div>
              </form>
              {events.length === 0 ? (
                <p className="text-xs text-muted-soft">
                  Aucun événement enregistré.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-[var(--radius-md)] border border-border-subtle bg-white p-4 dark:border-[#223644] dark:bg-[#15232B]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground">
                          {ev.title}
                        </p>
                        <StatusBadge
                          label={
                            ev.is_visible_to_client ? "Publié client" : "Interne"
                          }
                          tone={ev.is_visible_to_client ? "info" : "neutral"}
                        />
                      </div>
                      <p className="mt-1 text-xs text-muted-soft">
                        {formatDateFr(ev.event_date, true)}
                      </p>
                      {ev.description && (
                        <p className="mt-2 text-sm text-muted">
                          {ev.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "notes" && (
            <div className="space-y-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  await runAction(() => addCaseNoteAction(caseRecord.id, fd));
                  form.reset();
                }}
                className="space-y-3 rounded-[var(--radius-md)] border border-warning-border bg-warning-bg p-4 dark:border-[#B45309]/50 dark:bg-[#D97706]/14"
              >
                <p className="text-xs font-semibold text-warning dark:text-[#FCD34D]">
                  Zone strictement interne — jamais visible par le client
                </p>
                <input
                  name="title"
                  placeholder="Titre (optionnel)"
                  className={inputClass}
                />
                <textarea
                  name="content"
                  required
                  rows={3}
                  placeholder="Rédiger une note interne…"
                  className={textareaClass}
                />
                <LoadingButton
                  type="submit"
                  loading={busy}
                  loadingText="Enregistrement…"
                  className="btn-brand"
                >
                  Enregistrer la note
                </LoadingButton>
              </form>
              {notes.length === 0 ? (
                <p className="text-xs text-muted-soft">
                  Aucune note interne enregistrée.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {notes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-[var(--radius-md)] border border-border-subtle bg-white p-4 dark:border-[#223644] dark:bg-[#15232B]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground">
                          {n.title || "Note interne"}
                        </p>
                        <span className="text-xs text-muted-soft">
                          {formatDateFr(n.created_at, true)}
                        </span>
                      </div>
                      <p className="mt-2 whitespace-pre-line text-sm text-muted">
                        {n.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "historique" && (
            <div>
              {statusHistory.length === 0 ? (
                <p className="text-xs text-muted-soft">
                  Aucun changement de statut enregistré.
                </p>
              ) : (
                <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle">
                  {statusHistory.map((h) => (
                    <div
                      key={h.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-foreground">
                          {h.from_status ? `${h.from_status} → ` : ""}
                          {h.to_status}
                        </span>
                        {h.reason && (
                          <span className="ml-2 text-muted">— {h.reason}</span>
                        )}
                      </div>
                      <span className="text-muted-soft">
                        {formatDateFr(h.changed_at, true)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
