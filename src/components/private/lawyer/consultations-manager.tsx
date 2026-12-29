"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { updateConsultationAction } from "@/app/espace-avocat/ops-actions";
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";
import {
  CONSULTATION_MODE_LABELS,
  CONSULTATION_STATUS_LABELS,
  type ConsultationMode,
  type ConsultationStatus,
} from "@/types/private";

type ConsultationRow = {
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

export function ConsultationsManager({ requests }: { requests: ConsultationRow[] }) {
  const router = useRouter();
  const [selected, setSelected] = React.useState<ConsultationRow | null>(requests[0] ?? null);
  const [status, setStatus] = React.useState<ConsultationStatus>(selected?.status ?? "new");
  const [feesNote, setFeesNote] = React.useState(selected?.fees_note ?? "");
  const [agreedMode, setAgreedMode] = React.useState<ConsultationMode>(selected?.agreed_mode ?? selected?.preferred_mode ?? "tbd");
  const [publicResponse, setPublicResponse] = React.useState(selected?.lawyer_response_public ?? "");
  const [internalNotes, setInternalNotes] = React.useState(selected?.internal_notes ?? "");
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  function selectRow(row: ConsultationRow) {
    setSelected(row);
    setStatus(row.status);
    setFeesNote(row.fees_note ?? "");
    setAgreedMode(row.agreed_mode ?? row.preferred_mode ?? "tbd");
    setPublicResponse(row.lawyer_response_public ?? "");
    setInternalNotes(row.internal_notes ?? "");
    setFeedback(null);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-2.5 lg:col-span-5">
        {requests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
            Aucune demande de consultation enregistrée.
          </div>
        ) : (
          requests.map((r) => {
            const meta = CONSULTATION_STATUS_LABELS[r.status];
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRow(r)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  selected?.id === r.id ? "border-gold-500 bg-[#eff5fc]/50" : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-gold-600">
                    {r.reference_id}
                  </span>
                  <StatusBadge label={meta.label} tone={meta.tone} />
                </div>
                <p className="mt-1 text-sm font-semibold text-navy-950">{r.requester_name}</p>
                <p className="text-xs text-slate-500">{r.domain_label} · {formatDateFr(r.created_at)}</p>
              </button>
            );
          })
        )}
      </div>

      <div className="lg:col-span-7">
        {selected ? (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}
            <div className="border-b border-slate-100 pb-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold-600">{selected.reference_id}</p>
              <h2 className="font-display text-xl font-bold text-navy-950">{selected.requester_name}</h2>
              <p className="text-xs text-slate-600">
                {selected.requester_email} {selected.requester_phone ? `· ${selected.requester_phone}` : ""}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Domaine : <strong>{selected.domain_label}</strong> · Mode souhaité :{" "}
                <strong>{CONSULTATION_MODE_LABELS[selected.preferred_mode]}</strong>
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-navy-900">Exposé initial de la situation</p>
              <p className="mt-1 whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                {selected.situation_summary}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">Décision / Statut</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as ConsultationStatus)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
                  {Object.entries(CONSULTATION_STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">Modalité convenue</label>
                <select value={agreedMode} onChange={(e) => setAgreedMode(e.target.value as ConsultationMode)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
                  {Object.entries(CONSULTATION_MODE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Honoraires communiqués après examen (mention libre)</label>
              <textarea value={feesNote} onChange={(e) => setFeesNote(e.target.value)} rows={2} placeholder="Ex: Consultation initiale fixée après examen du besoin..." className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Réponse visible par le client</label>
              <textarea value={publicResponse} onChange={(e) => setPublicResponse(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Notes internes (privées)</label>
              <textarea value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const res = await updateConsultationAction(selected.id, {
                  status,
                  feesNote,
                  agreedMode,
                  lawyerResponsePublic: publicResponse,
                  internalNotes,
                });
                setBusy(false);
                setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
                if (res.ok) router.refresh();
              }}
              className="rounded-xl bg-gold-500 px-4 py-2 text-xs font-semibold text-white hover:bg-gold-600 disabled:opacity-60"
            >
              Enregistrer le traitement
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            Sélectionnez une demande à gauche pour l&apos;examiner.
          </div>
        )}
      </div>
    </div>
  );
}
