"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { submitClientConsultationAction } from "@/app/espace-client/actions";
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";
import {
  CONSULTATION_MODE_LABELS,
  CONSULTATION_STATUS_LABELS,
  type ConsultationMode,
  type ConsultationStatus,
} from "@/types/private";

export function ClientConsultationsPanel({
  requests,
}: {
  requests: Array<{
    id: string;
    reference_id: string;
    domain_label: string;
    preferred_mode: ConsultationMode;
    agreed_mode: ConsultationMode | null;
    status: ConsultationStatus;
    lawyer_response_public: string | null;
    fees_note: string | null;
    created_at: string;
  }>;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  return (
    <div className="space-y-6">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const res = await submitClientConsultationAction(new FormData(e.currentTarget));
          setBusy(false);
          setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
          if (res.ok) {
            e.currentTarget.reset();
            router.refresh();
          }
        }}
        className="space-y-3 rounded-xl border border-slate-200 bg-white p-5"
      >
        <h2 className="text-sm font-semibold text-navy-950">Soumettre une demande de consultation</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select name="domain_label" required className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Domaine juridique *</option>
            <option value="Droit pénal">Droit pénal</option>
            <option value="Droit civil">Droit civil</option>
            <option value="Droit du travail">Droit du travail</option>
            <option value="Droit minier">Droit minier</option>
            <option value="Droit des affaires">Droit des affaires</option>
            <option value="Droit de la famille">Droit de la famille</option>
            <option value="Droit médical">Droit médical</option>
          </select>
          <select name="preferred_mode" defaultValue="in_person" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            {Object.entries(CONSULTATION_MODE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <textarea name="situation_summary" required rows={3} placeholder="Décrivez brièvement votre besoin..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" disabled={busy} className="rounded-xl bg-gold-500 px-4 py-2 text-xs font-semibold text-white">
          Transmettre ma demande
        </button>
      </form>

      <div className="space-y-3">
        {requests.map((r) => {
          const meta = CONSULTATION_STATUS_LABELS[r.status];
          return (
            <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-gold-600">{r.reference_id}</span>
                <StatusBadge label={meta.label} tone={meta.tone} />
              </div>
              <p className="mt-1 text-sm font-semibold text-navy-950">{r.domain_label}</p>
              <p className="text-xs text-slate-500">
                Mode souhaité : {CONSULTATION_MODE_LABELS[r.preferred_mode]} · {formatDateFr(r.created_at)}
              </p>
              {r.fees_note && (
                <p className="mt-2 rounded-xl bg-slate-50 p-2.5 text-xs text-navy-900">
                  <strong>Honoraires :</strong> {r.fees_note}
                </p>
              )}
              {r.lawyer_response_public && (
                <p className="mt-2 rounded-xl bg-[#eff5fc] p-2.5 text-xs text-navy-900">
                  <strong>Réponse du cabinet :</strong> {r.lawyer_response_public}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
