"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, FileText, Upload } from "lucide-react";
import { DataTableToolbar } from "@/components/private/data-table-toolbar";
import {
  EmptyBlock,
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  formatDateFr,
  inputClass,
  selectClass,
} from "@/components/private/ui";
import {
  DOCUMENT_REVIEW_LABELS,
  type DocumentReviewStatus,
} from "@/types/private";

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
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [selectedFileName, setSelectedFileName] = React.useState<string | null>(
    null
  );
  const [search, setSearch] = React.useState("");
  const [reviewFilter, setReviewFilter] = React.useState("");

  const filteredDocuments = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((doc) => {
      if (reviewFilter && doc.review_status !== reviewFilter) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        (doc.legal_cases?.reference ?? "").toLowerCase().includes(q)
      );
    });
  }, [documents, search, reviewFilter]);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setUploading(true);
    setFeedback(null);
    const res = await fetch("/api/documents/upload", {
      method: "POST",
      body: new FormData(form),
    });
    const json = (await res.json()) as { ok: boolean; message?: string };
    setUploading(false);
    setFeedback({
      tone: json.ok ? "success" : "error",
      message: json.message ?? "Erreur lors de l'envoi.",
    });
    if (json.ok) {
      form.reset();
      setSelectedFileName(null);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}

      <Panel title="Déposer un document sécurisé">
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <input
              name="title"
              required
              placeholder="Titre du document *"
              className={inputClass}
            />
            <select name="case_id" className={selectClass}>
              <option value="">Dossier concerné (optionnel)</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.reference} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#CFD9E4] bg-[#F8FAFC] px-4 py-3.5 text-sm transition-colors hover:border-[#2E68A6] hover:bg-[#EDF4FB]/50">
            <span className="flex min-w-0 items-center gap-2.5 text-[#4A5A6B]">
              <FileText
                className="h-4.5 w-4.5 shrink-0 text-[#2E68A6]"
                aria-hidden="true"
              />
              <span className="truncate font-medium text-[#18293A]">
                {selectedFileName ?? "Choisir un fichier (PDF, DOCX, image)"}
              </span>
            </span>
            <span className="shrink-0 rounded-md border border-[#CFD9E4] bg-white px-3 py-1.5 text-xs font-semibold text-[#18293A]">
              Parcourir
            </span>
            <input
              name="file"
              type="file"
              required
              accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.webp"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setSelectedFileName(f ? f.name : null);
              }}
            />
          </label>

          <div className="flex justify-end">
            <LoadingButton
              type="submit"
              loading={uploading}
              loadingText="Envoi en cours…"
              leftIcon={<Upload className="h-4 w-4" aria-hidden="true" />}
              className="btn-primary"
            >
              Transmettre le document
            </LoadingButton>
          </div>
        </form>
      </Panel>

      <Panel
        title={`Mes fichiers (${documents.length})`}
        contentClassName="p-0 sm:p-0"
      >
        <DataTableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Rechercher par titre ou référence dossier…"
          resultCount={filteredDocuments.length}
          resultLabel="document"
          onReset={() => {
            setSearch("");
            setReviewFilter("");
          }}
          filters={[
            {
              key: "review",
              label: "Statut",
              value: reviewFilter,
              onChange: setReviewFilter,
              placeholder: "Tous les statuts",
              options: Object.entries(DOCUMENT_REVIEW_LABELS).map(([k, v]) => ({
                value: k,
                label: v.label,
              })),
            },
          ]}
        />

        <div className="p-5 sm:p-6">
          {filteredDocuments.length === 0 ? (
            <EmptyBlock
              icon={<FileText className="h-5 w-5" aria-hidden="true" />}
              title="Aucun document trouvé"
              description="Ajustez votre recherche ou déposez un nouveau document."
            />
          ) : (
            <div className="space-y-2.5">
              {filteredDocuments.map((doc) => {
                const meta = DOCUMENT_REVIEW_LABELS[doc.review_status];
                return (
                  <div
                    key={doc.id}
                    className="flex flex-col gap-3 rounded-xl border border-[#E4EAF1] bg-white p-4 transition-colors hover:border-[#CFD9E4] hover:bg-[#F8FAFC] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#18293A]">
                        {doc.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {doc.source === "client_submission"
                          ? "Déposé par vous"
                          : "Partagé par le cabinet"}
                        {doc.legal_cases?.reference
                          ? ` · ${doc.legal_cases.reference}`
                          : ""}{" "}
                        · {formatDateFr(doc.created_at)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <StatusBadge label={meta.label} tone={meta.tone} />
                      <a
                        href={`/api/documents/${doc.id}/download`}
                        className="btn-secondary"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Télécharger</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
