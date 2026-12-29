"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, Upload } from "lucide-react";
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";
import { DOCUMENT_REVIEW_LABELS, type DocumentReviewStatus } from "@/types/private";

export function ClientDocumentsPanel({
  documents,
  cases,
}: {
  documents: Array<{
    id: string;
    title: string;
    source: string;
    review_status: DocumentReviewStatus;
    created_at: string;
    legal_cases: { reference: string } | null;
  }>;
  cases: Array<{ id: string; reference: string; title: string }>;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [uploading, setUploading] = React.useState(false);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setUploading(true);
    setFeedback(null);
    const res = await fetch("/api/documents/upload", { method: "POST", body: new FormData(e.currentTarget) });
    const json = (await res.json()) as { ok: boolean; message?: string };
    setUploading(false);
    setFeedback({ tone: json.ok ? "success" : "error", message: json.message ?? "Erreur." });
    if (json.ok) {
      e.currentTarget.reset();
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      <form onSubmit={handleUpload} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-950">
          <Upload className="h-4 w-4 text-gold-600" /> Déposer un document sécurisé
        </h2>
        <p className="text-xs text-slate-500">
          Tout fichier déposé est placé en zone de réception sécurisée et examiné par Me KABILA MUTEKE ARMEL avant validation.
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input name="title" required placeholder="Titre du document *" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select name="case_id" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Dossier concerné (optionnel)</option>
            {cases.map((c) => <option key={c.id} value={c.id}>{c.reference} — {c.title}</option>)}
          </select>
          <input name="file" type="file" required accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.webp" className="text-xs" />
        </div>
        <button type="submit" disabled={uploading} className="rounded-xl bg-gold-500 px-4 py-2 text-xs font-semibold text-white">
          {uploading ? "Envoi en cours..." : "Transmettre le document"}
        </button>
      </form>

      <div className="space-y-2.5">
        {documents.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
            Aucun document disponible pour le moment.
          </p>
        ) : (
          documents.map((doc) => {
            const meta = DOCUMENT_REVIEW_LABELS[doc.review_status];
            return (
              <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div>
                  <p className="text-sm font-semibold text-navy-950">{doc.title}</p>
                  <p className="text-xs text-slate-500">
                    {doc.source === "client_submission" ? "Déposé par vous" : "Partagé par le cabinet"}
                    {doc.legal_cases?.reference ? ` · ${doc.legal_cases.reference}` : ""} · {formatDateFr(doc.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={meta.label} tone={meta.tone} />
                  <a
                    href={`/api/documents/${doc.id}/download`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" /> Télécharger
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
