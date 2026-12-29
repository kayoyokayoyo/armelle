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
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";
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
  parties: Array<{ id: string; party_role: string; full_name: string; organization: string | null; is_visible_to_client: boolean }>;
  events: Array<{ id: string; title: string; description: string | null; event_date: string; is_visible_to_client: boolean }>;
  notes: Array<{ id: string; title: string | null; content: string; created_at: string }>;
  statusHistory: Array<{ id: string; from_status: string | null; to_status: string; reason: string | null; changed_at: string }>;
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<"pilotage" | "parties" | "evenements" | "notes" | "historique">("pilotage");
  const [status, setStatus] = React.useState<CaseStatusValue>(caseRecord.status);
  const [statusReason, setStatusReason] = React.useState("");
  const [publishStatus, setPublishStatus] = React.useState(true);
  const [stepId, setStepId] = React.useState(caseRecord.current_step_id ?? "");
  const [stepNote, setStepNote] = React.useState("");
  const [clientSummary, setClientSummary] = React.useState(caseRecord.client_summary ?? "");
  const [visibleToClient, setVisibleToClient] = React.useState(caseRecord.is_visible_to_client);
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function runAction(fn: () => Promise<{ ok: boolean; message: string }>) {
    setBusy(true);
    setFeedback(null);
    const res = await fn();
    setBusy(false);
    setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-5">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { id: "pilotage", label: "Statut & Workflow" },
          { id: "parties", label: `Parties (${parties.length})` },
          { id: "evenements", label: `Événements (${events.length})` },
          { id: "notes", label: `Notes internes (${notes.length})` },
          { id: "historique", label: "Historique" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-2.5 text-xs font-semibold transition-colors ${
              tab === t.id
                ? "border-b-2 border-gold-500 text-navy-950"
                : "text-slate-500 hover:text-navy-950"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "pilotage" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-navy-950">Statut général du dossier</h3>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CaseStatusValue)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {Object.entries(CASE_STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <textarea
              value={statusReason}
              onChange={(e) => setStatusReason(e.target.value)}
              rows={2}
              placeholder="Motif du changement (obligatoire pour réouverture après clôture/archivage)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input type="checkbox" checked={publishStatus} onChange={(e) => setPublishStatus(e.target.checked)} />
              Notifier et publier ce changement au client
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={() => runAction(() => updateCaseStatusAction(caseRecord.id, status, statusReason, publishStatus))}
              className="rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white"
            >
              Mettre à jour le statut
            </button>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-navy-950">Étape opérationnelle (Workflow)</h3>
            {workflowSteps.length === 0 ? (
              <p className="text-xs text-slate-500">Aucun workflow associé à ce type de dossier.</p>
            ) : (
              <>
                <select
                  value={stepId}
                  onChange={(e) => setStepId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Sélectionner une étape</option>
                  {workflowSteps.map((s) => (
                    <option key={s.id} value={s.id}>{s.sort_order}. {s.label}</option>
                  ))}
                </select>
                <input
                  value={stepNote}
                  onChange={(e) => setStepNote(e.target.value)}
                  placeholder="Note de transition (optionnel)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={busy || !stepId}
                  onClick={() => runAction(() => updateCaseStepAction(caseRecord.id, stepId, stepNote, true))}
                  className="rounded-xl bg-gold-500 px-4 py-2 text-xs font-semibold text-white"
                >
                  Valider l&apos;étape
                </button>
              </>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
            <h3 className="text-sm font-semibold text-navy-950">Informations publiées au client</h3>
            <textarea
              value={clientSummary}
              onChange={(e) => setClientSummary(e.target.value)}
              rows={3}
              placeholder="Synthèse claire et autorisée visible depuis l'espace client..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input type="checkbox" checked={visibleToClient} onChange={(e) => setVisibleToClient(e.target.checked)} />
              Dossier visible dans l&apos;espace client
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={() => runAction(() => updateCaseClientSummaryAction(caseRecord.id, clientSummary, visibleToClient))}
              className="rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white"
            >
              Enregistrer la synthèse client
            </button>
          </div>
        </div>
      )}

      {tab === "parties" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              await runAction(() => addCasePartyAction(caseRecord.id, fd));
              e.currentTarget.reset();
            }}
            className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4"
          >
            <input name="full_name" required placeholder="Nom complet / Société" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input name="party_role" required placeholder="Qualité (Partie adverse, etc.)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input name="organization" placeholder="Organisation" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" disabled={busy} className="rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white">Ajouter</button>
          </form>
          <div className="space-y-2">
            {parties.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-navy-950">{p.full_name}</p>
                  <p className="text-xs text-slate-500">{p.party_role}{p.organization ? ` · ${p.organization}` : ""}</p>
                </div>
                <StatusBadge label={p.is_visible_to_client ? "Visible client" : "Interne"} tone={p.is_visible_to_client ? "info" : "neutral"} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "evenements" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              await runAction(() => addCaseEventAction(caseRecord.id, fd));
              e.currentTarget.reset();
            }}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input name="title" required placeholder="Titre de l'événement" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input name="event_date" type="datetime-local" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <textarea name="description" rows={2} placeholder="Détails" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input type="checkbox" name="is_visible_to_client" /> Publier au client
              </label>
              <button type="submit" disabled={busy} className="rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white">Ajouter l&apos;événement</button>
            </div>
          </form>
          <div className="space-y-2">
            {events.map((ev) => (
              <div key={ev.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-navy-950">{ev.title}</p>
                  <StatusBadge label={ev.is_visible_to_client ? "Publié client" : "Interne"} tone={ev.is_visible_to_client ? "info" : "neutral"} />
                </div>
                <p className="mt-1 text-xs text-slate-500">{formatDateFr(ev.event_date, true)}</p>
                {ev.description && <p className="mt-2 text-sm text-slate-700">{ev.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "notes" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              await runAction(() => addCaseNoteAction(caseRecord.id, fd));
              e.currentTarget.reset();
            }}
            className="space-y-3 rounded-xl border border-[#ebd0ab] bg-[#fdf5ea]/40 p-4"
          >
            <p className="text-xs font-semibold text-[#9a5b13]">Zone strictement interne — jamais visible par le client</p>
            <input name="title" placeholder="Titre (optionnel)" className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" />
            <textarea name="content" required rows={3} placeholder="Rédiger une note interne..." className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" />
            <button type="submit" disabled={busy} className="rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white">Enregistrer la note</button>
          </form>
          <div className="space-y-2">
            {notes.map((n) => (
              <div key={n.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-navy-950">{n.title || "Note interne"}</p>
                  <span className="text-xs text-slate-500">{formatDateFr(n.created_at, true)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{n.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "historique" && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-5">
          {statusHistory.length === 0 ? (
            <p className="text-xs text-slate-500">Aucun changement de statut enregistré.</p>
          ) : (
            statusHistory.map((h) => (
              <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-2 text-xs">
                <div>
                  <span className="font-semibold text-navy-950">
                    {h.from_status ? `${h.from_status} → ` : ""}{h.to_status}
                  </span>
                  {h.reason && <span className="ml-2 text-slate-600">— {h.reason}</span>}
                </div>
                <span className="text-slate-400">{formatDateFr(h.changed_at, true)}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
