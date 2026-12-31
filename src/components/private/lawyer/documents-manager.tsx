"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, FileText, Share2, Upload } from "lucide-react";
import {
  reviewDocumentAction,
  toggleDocumentShareAction,
} from "@/app/espace-avocat/doc-blog-actions";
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
  tableHeadClass,
  tableRowClass,
} from "@/components/private/ui";
import {
  DOCUMENT_REVIEW_LABELS,
  type DocumentReviewStatus,
} from "@/types/private";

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
  const [visibilityFilter, setVisibilityFilter] = React.useState("");

  const filteredDocuments = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((doc) => {
      if (reviewFilter && doc.review_status !== reviewFilter) return false;
      if (visibilityFilter && doc.visibility !== visibilityFilter) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        (doc.clients?.display_name ?? "").toLowerCase().includes(q) ||
        (doc.legal_cases?.reference ?? "").toLowerCase().includes(q)
      );
    });
  }, [documents, search, reviewFilter, visibilityFilter]);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setUploading(true);
    setFeedback(null);
    const fd = new FormData(form);
    const res = await fetch("/api/documents/upload", {
      method: "POST",
      body: fd,
    });
    const json = (await res.json()) as { ok: boolean; message?: string };
    setUploading(false);
    setFeedback({
      tone: json.ok ? "success" : "error",
      message: json.message ?? "Erreur lors de l'import.",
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

      <Panel title="Déposer un document">
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <input
              name="title"
              required
              placeholder="Titre du document *"
              className={inputClass}
            />
            <select name="client_id" className={selectClass}>
              <option value="">Sans client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.display_name}
                </option>
              ))}
            </select>
            <select name="case_id" className={selectClass}>
              <option value="">Sans dossier</option>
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
                {selectedFileName ??
                  "Choisir un fichier (PDF, DOCX, image, TXT)"}
              </span>
            </span>
            <span className="shrink-0 rounded-md border border-[#CFD9E4] bg-white px-3 py-1.5 text-xs font-semibold text-[#18293A]">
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

          <div className="flex justify-end">
            <LoadingButton
              type="submit"
              loading={uploading}
              loadingText="Import en cours…"
              leftIcon={<Upload className="h-4 w-4" aria-hidden="true" />}
              className="btn-primary"
            >
              Importer le document
            </LoadingButton>
          </div>
        </form>
      </Panel>

      <Panel
        title={`Bibliothèque (${documents.length})`}
        contentClassName="p-0 sm:p-0"
      >
        <DataTableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Rechercher par titre, client ou dossier…"
          resultCount={filteredDocuments.length}
          resultLabel="document"
          onReset={() => {
            setSearch("");
            setReviewFilter("");
            setVisibilityFilter("");
          }}
          filters={[
            {
              key: "review",
              label: "Statut d'examen",
              value: reviewFilter,
              onChange: setReviewFilter,
              placeholder: "Tous les statuts",
              options: Object.entries(DOCUMENT_REVIEW_LABELS).map(([k, v]) => ({
                value: k,
                label: v.label,
              })),
            },
            {
              key: "visibility",
              label: "Visibilité",
              value: visibilityFilter,
              onChange: setVisibilityFilter,
              placeholder: "Toutes visibilités",
              options: [
                { value: "private", label: "Privé" },
                { value: "shared", label: "Partagé client" },
              ],
            },
          ]}
        />

        {filteredDocuments.length === 0 ? (
          <div className="p-6">
            <EmptyBlock
              icon={<FileText className="h-5 w-5" aria-hidden="true" />}
              title="Aucun document trouvé"
              description="Ajustez vos filtres ou importez un nouveau document."
            />
          </div>
        ) : (
          <div className="overflow-x-auto bg-white">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className={tableHeadClass}>
                <tr>
                  <th className="py-3 pl-5 pr-4 whitespace-nowrap sm:pl-6">
                    Document
                  </th>
                  <th className="py-3 pr-4 whitespace-nowrap">
                    Client / Dossier
                  </th>
                  <th className="py-3 pr-4 whitespace-nowrap">Origine</th>
                  <th className="py-3 pr-4 whitespace-nowrap">Examen</th>
                  <th className="py-3 pr-4 whitespace-nowrap">Visibilité</th>
                  <th className="py-3 pr-5 text-right whitespace-nowrap sm:pr-6">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredDocuments.map((doc) => {
                  const reviewMeta = DOCUMENT_REVIEW_LABELS[doc.review_status];
                  return (
                    <tr key={doc.id} className={tableRowClass}>
                      <td className="py-3.5 pl-5 pr-4 sm:pl-6">
                        <p className="font-semibold text-[#18293A]">
                          {doc.title}
                        </p>
                        <p className="text-[0.72rem] text-[#64748B]">
                          {formatDateFr(doc.created_at)}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs">
                        <div className="font-medium text-[#18293A]">
                          {doc.clients?.display_name ?? "—"}
                        </div>
                        <div className="font-mono text-[#2E68A6]">
                          {doc.legal_cases?.reference ?? ""}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#4A5A6B] whitespace-nowrap">
                        {doc.source === "client_submission"
                          ? "Réception client"
                          : doc.source === "generated"
                          ? "Généré"
                          : "Avocat"}
                      </td>
                      <td className="py-3.5 pr-4 whitespace-nowrap">
                        <StatusBadge
                          label={reviewMeta.label}
                          tone={reviewMeta.tone}
                        />
                      </td>
                      <td className="py-3.5 pr-4 whitespace-nowrap">
                        <StatusBadge
                          label={
                            doc.visibility === "shared"
                              ? "Partagé client"
                              : "Privé"
                          }
                          tone={doc.visibility === "shared" ? "info" : "neutral"}
                        />
                      </td>
                      <td className="py-3.5 pr-5 sm:pr-6">
                        <div className="flex flex-wrap items-center justify-end gap-2 text-xs">
                          <a
                            href={`/api/documents/${doc.id}/download`}
                            className="inline-flex items-center gap-1 rounded-md border border-[#E4EAF1] bg-white px-2.5 py-1.5 font-semibold text-[#18293A] transition-colors hover:border-[#CFD9E4] hover:bg-[#F8FAFC]"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Télécharger</span>
                          </a>
                          {doc.review_status === "pending_review" && (
                            <>
                              <button
                                type="button"
                                onClick={async () => {
                                  await reviewDocumentAction(
                                    doc.id,
                                    "accepted",
                                    "Pièce validée."
                                  );
                                  router.refresh();
                                }}
                                className="rounded-md border border-[#A7E8CB] bg-[#ECFDF5] px-2.5 py-1.5 font-semibold text-[#0F7652] transition-colors hover:opacity-85"
                              >
                                Valider
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await reviewDocumentAction(
                                    doc.id,
                                    "replacement_requested",
                                    "Merci de transmettre une version lisible."
                                  );
                                  router.refresh();
                                }}
                                className="rounded-md border border-[#F2D199] bg-[#FEF7EA] px-2.5 py-1.5 font-semibold text-[#9A5B13] transition-colors hover:opacity-85"
                              >
                                Remplacer
                              </button>
                            </>
                          )}
                          {doc.client_id && (
                            <button
                              type="button"
                              onClick={async () => {
                                await toggleDocumentShareAction(
                                  doc.id,
                                  doc.client_id!,
                                  doc.visibility !== "shared"
                                );
                                router.refresh();
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E4EAF1] bg-white px-2.5 py-1.5 font-semibold text-[#2E68A6] transition-colors hover:border-[#2E68A6] hover:bg-[#EDF4FB]"
                            >
                              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {doc.visibility === "shared"
                                  ? "Révoquer"
                                  : "Partager"}
                              </span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
