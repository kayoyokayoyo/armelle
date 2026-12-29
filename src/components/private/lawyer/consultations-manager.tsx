"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { updateConsultationAction } from "@/app/espace-avocat/ops-actions";
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";
import { cn } from "@/lib/utils";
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

type FilterKey = "all" | "new" | "under_review" | "other";

export function ConsultationsManager({ requests }: { requests: ConsultationRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = React.useState<FilterKey>("all");
  const [selected, setSelected] = React.useState<ConsultationRow | null>(requests[0] ?? null);
  const [status, setStatus] = React.useState<ConsultationStatus>(selected?.status ?? "new");
  const [feesNote, setFeesNote] = React.useState(selected?.fees_note ?? "");
  const [agreedMode, setAgreedMode] = React.useState<ConsultationMode>(
    selected?.agreed_mode ?? selected?.preferred_mode ?? "tbd"
  );
  const [publicResponse, setPublicResponse] = React.useState(
    selected?.lawyer_response_public ?? ""
  );
  const [internalNotes, setInternalNotes] = React.useState(selected?.internal_notes ?? "");
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);

  const filtered = React.useMemo(() => {
    if (filter === "all") return requests;
    if (filter === "new") return requests.filter((r) => r.status === "new");
    if (filter === "under_review") {
      return requests.filter((r) => r.status === "under_review");
    }
    return requests.filter((r) => r.status !== "new" && r.status !== "under_review");
  }, [filter, requests]);

  function selectRow(row: ConsultationRow) {
    setSelected(row);
    setStatus(row.status);
    setFeesNote(row.fees_note ?? "");
    setAgreedMode(row.agreed_mode ?? row.preferred_mode ?? "tbd");
    setPublicResponse(row.lawyer_response_public ?? "");
    setInternalNotes(row.internal_notes ?? "");
    setFeedback(null);
  }

  const counts = {
    all: requests.length,
    new: requests.filter((r) => r.status === "new").length,
    under_review: requests.filter((r) => r.status === "under_review").length,
  };

  const fieldClass =
    "mt-1.5 w-full rounded-sm border border-stone-300 bg-ivory-50 px-3 py-2 text-sm text-navy-950 placeholder:text-stone-400 focus:border-gold-500 focus:outline-none";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Liste des demandes */}
      <div className="space-y-3 lg:col-span-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "all", label: `Toutes (${counts.all})` },
              { key: "new", label: `Nouvelles (${counts.new})` },
              { key: "under_review", label: `En examen (${counts.under_review})` },
              { key: "other", label: "Traitées" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={cn(
                "rounded-sm px-2.5 py-1.5 text-xs font-semibold transition-colors",
                filter === tab.key
                  ? "bg-navy-950 text-ivory-50"
                  : "bg-ivory-100 text-stone-600 hover:bg-stone-200/70 hover:text-navy-950"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-stone-200 overflow-hidden rounded border border-stone-200 bg-ivory-50">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500">
              Aucune demande dans cette catégorie.
            </div>
          ) : (
            filtered.map((r) => {
              const meta = CONSULTATION_STATUS_LABELS[r.status];
              const isSelected = selected?.id === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectRow(r)}
                  className={cn(
                    "w-full border-l-2 px-4 py-3.5 text-left transition-colors",
                    isSelected
                      ? "border-l-gold-500 bg-info-bg/50"
                      : "border-l-transparent bg-ivory-50 hover:bg-ivory-100/60"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[0.7rem] font-semibold tracking-wider text-gold-600">
                      {r.reference_id}
                    </span>
                    <StatusBadge label={meta.label} tone={meta.tone} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-navy-950">
                    {r.requester_name}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {r.domain_label} · {formatDateFr(r.created_at)}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Détail et traitement */}
      <div className="lg:col-span-7">
        {selected ? (
          <div className="rounded border border-stone-200 bg-ivory-50">
            {/* En-tête */}
            <div className="border-b border-stone-200 px-6 py-5">
              {feedback && (
                <div className="mb-4">
                  <FeedbackBanner tone={feedback.tone} message={feedback.message} />
                </div>
              )}

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold tracking-wider text-gold-600">
                    {selected.reference_id}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-navy-950">
                    {selected.requester_name}
                  </h2>
                </div>
                <StatusBadge
                  label={CONSULTATION_STATUS_LABELS[selected.status].label}
                  tone={CONSULTATION_STATUS_LABELS[selected.status].tone}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-stone-600">
                <a
                  href={`mailto:${selected.requester_email}`}
                  className="inline-flex items-center gap-1.5 hover:text-gold-600 hover:underline"
                >
                  <Mail className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                  <span>{selected.requester_email}</span>
                </a>
                {selected.requester_phone && (
                  <a
                    href={`tel:${selected.requester_phone}`}
                    className="inline-flex items-center gap-1.5 hover:text-gold-600 hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                    <span>{selected.requester_phone}</span>
                  </a>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-stone-100 pt-3 text-xs text-stone-500">
                <span>
                  Domaine : <strong className="text-navy-950">{selected.domain_label}</strong>
                </span>
                <span>
                  Mode souhaité :{" "}
                  <strong className="text-navy-950">
                    {CONSULTATION_MODE_LABELS[selected.preferred_mode]}
                  </strong>
                </span>
                <span>
                  Reçue le : <strong className="text-navy-950">{formatDateFr(selected.created_at)}</strong>
                </span>
              </div>
            </div>

            {/* Exposé */}
            <div className="border-b border-stone-200 bg-ivory-100/50 px-6 py-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-stone-500">
                Exposé de la situation
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                {selected.situation_summary}
              </p>
            </div>

            {/* Formulaire de traitement */}
            <div className="space-y-4 px-6 py-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy-900">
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
                  <label className="block text-xs font-semibold text-navy-900">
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
                <label className="block text-xs font-semibold text-navy-900">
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
                <label className="block text-xs font-semibold text-navy-900">
                  Réponse visible par le client
                </label>
                <textarea
                  value={publicResponse}
                  onChange={(e) => setPublicResponse(e.target.value)}
                  rows={2}
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Notes internes (privées)
                </label>
                <textarea
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  rows={2}
                  className={fieldClass}
                />
              </div>

              <div className="pt-1">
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
                    setFeedback({
                      tone: res.ok ? "success" : "error",
                      message: res.message,
                    });
                    if (res.ok) router.refresh();
                  }}
                  className="inline-flex items-center justify-center rounded-sm bg-gold-500 px-5 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-gold-600 disabled:opacity-60"
                >
                  {busy ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded border border-stone-200 bg-ivory-50 p-10 text-center text-xs text-stone-500">
            Sélectionnez une demande à gauche pour l&apos;examiner.
          </div>
        )}
      </div>
    </div>
  );
}
