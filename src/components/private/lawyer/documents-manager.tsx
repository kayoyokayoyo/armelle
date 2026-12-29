"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, FileText, Share2, Upload } from "lucide-react";
import {
  reviewDocumentAction,
  toggleDocumentShareAction,
} from "@/app/espace-avocat/doc-blog-actions";
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";
import { DOCUMENT_REVIEW_LABELS, type DocumentReviewStatus } from "@/types/private";

export function DocumentsManager({
  documents,
  clients,
  cases,
}: {
  documents: Array<{
    id: string;
    title: string;
    category: string;
    source: string;
    visibility: string;
    review_status: DocumentReviewStatus;
    client_id: string | null;
    created_at: string;
    clients: { display_name: string } | null;
    legal_cases: { reference: string } | null;
  }>;
  clients: Array<{ id: string; display_name: string }>;
  cases: Array<{ id: string; reference: string; title: string }>;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [selectedFileName, setSelectedFileName] = React.useState<string | null>(null);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setUploading(true);
    setFeedback(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/documents/upload", { method: "POST", body: fd });
    const json = (await res.json()) as { ok: boolean; message?: string };
    setUploading(false);
    setFeedback({ tone: json.ok ? "success" : "error", message: json.message ?? "Erreur upload." });
    if (json.ok) {
      e.currentTarget.reset();
      setSelectedFileName(null);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      <form onSubmit={handleUpload} className="space-y-4 rounded border border-stone-200 bg-ivory-50 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-950">
          <Upload className="h-4 w-4 text-gold-600" aria-hidden="true" />
          Déposer un document (privé par défaut)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            name="title"
            required
            placeholder="Titre du document *"
            className="rounded-sm border border-stone-300 bg-ivory-50 px-3 py-2 text-sm text-navy-950 focus:border-gold-500 focus:outline-none"
          />
          <select
            name="client_id"
            className="rounded-sm border border-stone-300 bg-ivory-50 px-3 py-2 text-sm text-navy-950 focus:border-gold-500 focus:outline-none"
          >
            <option value="">Sans client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.display_name}
              </option>
            ))}
          </select>
          <select
            name="case_id"
            className="rounded-sm border border-stone-300 bg-ivory-50 px-3 py-2 text-sm text-navy-950 focus:border-gold-500 focus:outline-none"
          >
            <option value="">Sans dossier</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.reference} — {c.title}
              </option>
            ))}
          </select>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-sm border border-dashed border-stone-300 bg-ivory-100/60 px-4 py-3 text-sm transition-colors hover:border-gold-500 hover:bg-info-bg/40">
          <span className="flex min-w-0 items-center gap-2.5 text-stone-700">
            <FileText className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
            <span className="truncate font-medium">
              {selectedFileName ?? "Choisir un fichier (PDF, DOCX, image, TXT)"}
            </span>
          </span>
          <span className="shrink-0 rounded-sm border border-stone-300 bg-ivory-50 px-3 py-1 text-xs font-semibold text-navy-950">
            Parcourir
          </span>
          <input
            name="file"
            type="file"
            required
            accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.webp,.txt"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setSelectedFileName(f ? f.name : null);
            }}
          />
        </label>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded-sm bg-gold-500 px-4 py-2 text-xs font-semibold text-ivory-50 transition-colors hover:bg-gold-600 disabled:opacity-60"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{uploading ? "Import en cours…" : "Importer le document"}</span>
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-slate-200 text-[0.72rem] uppercase tracking-[0.08em] text-slate-500">
            <tr>
              <th className="px-4 py-3">Document</th>
              <th className="px-4 py-3">Client / Dossier</th>
              <th className="px-4 py-3">Origine</th>
              <th className="px-4 py-3">Statut d&apos;examen</th>
              <th className="px-4 py-3">Visibilité</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {documents.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-500">
                  Aucun document dans la bibliothèque.
                </td>
              </tr>
            ) : (
              documents.map((doc) => {
                const reviewMeta = DOCUMENT_REVIEW_LABELS[doc.review_status];
                return (
                  <tr key={doc.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-950">{doc.title}</p>
                      <p className="text-[0.7rem] text-slate-500">{formatDateFr(doc.created_at)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div>{doc.clients?.display_name ?? "—"}</div>
                      <div className="text-gold-600">{doc.legal_cases?.reference ?? ""}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {doc.source === "client_submission" ? "Réception client" : doc.source === "generated" ? "Généré" : "Avocat"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={reviewMeta.label} tone={reviewMeta.tone} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={doc.visibility === "shared" ? "Partagé client" : "Privé"}
                        tone={doc.visibility === "shared" ? "info" : "neutral"}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <a
                          href={`/api/documents/${doc.id}/download`}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2 py-1 font-medium hover:bg-slate-100"
                        >
                          <Download className="h-3 w-3" /> Télécharger
                        </a>
                        {doc.review_status === "pending_review" && (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                await reviewDocumentAction(doc.id, "accepted", "Pièce validée.");
                                router.refresh();
                              }}
                              className="rounded-xl border border-[#b7dccb] bg-[#eef7f3] px-2 py-1 font-semibold text-[#1b6b4b]"
                            >
                              Valider
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await reviewDocumentAction(doc.id, "replacement_requested", "Merci de transmettre une version lisible.");
                                router.refresh();
                              }}
                              className="rounded-xl border border-[#ebd0ab] bg-[#fdf5ea] px-2 py-1 font-semibold text-[#9a5b13]"
                            >
                              Remplacer
                            </button>
                          </>
                        )}
                        {doc.client_id && (
                          <button
                            type="button"
                            onClick={async () => {
                              await toggleDocumentShareAction(doc.id, doc.client_id!, doc.visibility !== "shared");
                              router.refresh();
                            }}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2 py-1 font-medium hover:bg-slate-100"
                          >
                            <Share2 className="h-3 w-3" />
                            {doc.visibility === "shared" ? "Révoquer" : "Partager"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
