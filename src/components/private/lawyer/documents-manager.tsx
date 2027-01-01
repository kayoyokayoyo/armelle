"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, FileText, Plus, Share2, Upload } from "lucide-react";
import {
  reviewDocumentAction,
  toggleDocumentShareAction,
} from "@/app/espace-avocat/doc-blog-actions";
import { DataTableToolbar } from "@/components/private/data-table-toolbar";
import {
  AppModal,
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
import { ConfirmModal } from "@/design-system/components/primitives";
import { playFeedbackSound } from "@/components/private/feedback-sound";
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
  const [modalOpen, setModalOpen] = React.useState(false);
  const [confirmRevoke, setConfirmRevoke] = React.useState<{
    id: string;
    clientId: string;
    title: string;
  } | null>(null);
  const [actionBusy, setActionBusy] = React.useState(false);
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
      setModalOpen(false);
      router.refresh();
    }
  }

  return (
    <div className="space-y-5">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}

      <Panel
        title={`Bibliothèque (${documents.length})`}
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Déposer</span>
          </button>
        }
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
              action={
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="btn-primary"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Déposer un document</span>
                </button>
              }
            />
          </div>
        ) : (
          <>
            {/* Vue liste mobile épurée */}
            <div className="divide-y divide-border-subtle md:hidden">
              {filteredDocuments.map((doc) => {
                const reviewMeta = DOCUMENT_REVIEW_LABELS[doc.review_status];
                return (
                  <div
                    key={`m-${doc.id}`}
                    className="flex flex-col gap-2.5 px-4 py-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {doc.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted-soft">
                          {doc.clients?.display_name ?? "—"}
                          {doc.legal_cases?.reference
                            ? ` · ${doc.legal_cases.reference}`
                            : ""}{" "}
                          · {formatDateFr(doc.created_at)}
                        </p>
                      </div>
                      <StatusBadge
                        label={reviewMeta.label}
                        tone={reviewMeta.tone}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`/api/documents/${doc.id}/download`}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-border-subtle bg-white px-3 text-xs font-medium text-foreground hover:bg-surface"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Télécharger</span>
                      </a>
                      {doc.client_id && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (doc.visibility === "shared") {
                              setConfirmRevoke({
                                id: doc.id,
                                clientId: doc.client_id!,
                                title: doc.title,
                              });
                              return;
                            }
                            await toggleDocumentShareAction(
                              doc.id,
                              doc.client_id!,
                              true
                            );
                            playFeedbackSound("success");
                            setFeedback({
                              tone: "success",
                              message: "Document partagé avec le client.",
                            });
                            router.refresh();
                          }}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-info-border bg-info-bg px-3 text-xs font-medium text-info cursor-pointer"
                        >
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {doc.visibility === "shared" ? "Révoquer" : "Partager"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Vue tableau desktop */}
            <div className="hidden overflow-x-auto bg-white md:block">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className={tableHeadClass}>
                  <tr>
                    <th className="py-3.5 pl-6 pr-4 whitespace-nowrap">
                      Document
                    </th>
                    <th className="py-3.5 pr-4 whitespace-nowrap">
                      Client / Dossier
                    </th>
                    <th className="py-3.5 pr-4 whitespace-nowrap">Origine</th>
                    <th className="py-3.5 pr-4 whitespace-nowrap">Examen</th>
                    <th className="py-3.5 pr-4 whitespace-nowrap">Visibilité</th>
                    <th className="py-3.5 pr-6 text-right whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocuments.map((doc) => {
                    const reviewMeta = DOCUMENT_REVIEW_LABELS[doc.review_status];
                    return (
                      <tr key={doc.id} className={tableRowClass}>
                        <td className="py-4 pl-6 pr-4">
                          <p className="font-semibold text-foreground">
                            {doc.title}
                          </p>
                          <p className="text-xs text-muted-soft">
                            {formatDateFr(doc.created_at)}
                          </p>
                        </td>
                        <td className="py-4 pr-4 text-xs">
                          <div className="font-medium text-foreground">
                            {doc.clients?.display_name ?? "—"}
                          </div>
                          <div className="font-mono text-action-500">
                            {doc.legal_cases?.reference ?? ""}
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-xs text-muted whitespace-nowrap">
                          {doc.source === "client_submission"
                            ? "Réception client"
                            : doc.source === "generated"
                            ? "Généré"
                            : "Avocat"}
                        </td>
                        <td className="py-4 pr-4 whitespace-nowrap">
                          <StatusBadge
                            label={reviewMeta.label}
                            tone={reviewMeta.tone}
                          />
                        </td>
                        <td className="py-4 pr-4 whitespace-nowrap">
                          <StatusBadge
                            label={
                              doc.visibility === "shared"
                                ? "Partagé client"
                                : "Privé"
                            }
                            tone={doc.visibility === "shared" ? "info" : "neutral"}
                          />
                        </td>
                        <td className="py-4 pr-6">
                          <div className="flex flex-wrap items-center justify-end gap-2 text-xs">
                            <a
                              href={`/api/documents/${doc.id}/download`}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-border-subtle bg-white px-3 font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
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
                                  className="min-h-[34px] rounded-full border border-success-border bg-success-bg px-3 font-medium text-success transition-opacity hover:opacity-85 cursor-pointer"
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
                                  className="min-h-[34px] rounded-full border border-warning-border bg-warning-bg px-3 font-medium text-warning transition-opacity hover:opacity-85 cursor-pointer"
                                >
                                  Remplacer
                                </button>
                              </>
                            )}
                            {doc.client_id && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (doc.visibility === "shared") {
                                    setConfirmRevoke({
                                      id: doc.id,
                                      clientId: doc.client_id!,
                                      title: doc.title,
                                    });
                                    return;
                                  }
                                  await toggleDocumentShareAction(
                                    doc.id,
                                    doc.client_id!,
                                    true
                                  );
                                  playFeedbackSound("success");
                                  setFeedback({
                                    tone: "success",
                                    message: "Document partagé avec le client.",
                                  });
                                  router.refresh();
                                }}
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-info-border bg-info-bg px-3 font-medium text-info transition-colors hover:opacity-90 cursor-pointer"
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
          </>
        )}
      </Panel>

      <AppModal
        open={modalOpen}
        onClose={() => !uploading && setModalOpen(false)}
        title="Déposer un document"
        description="Importez une pièce (PDF, DOCX, image ou TXT) et rattachez-la si besoin."
        size="lg"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <input
              name="title"
              required
              placeholder="Titre du document *"
              className={`${inputClass} sm:col-span-2`}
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

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-md)] border border-dashed border-border-strong bg-surface/60 px-4 py-3.5 text-sm transition-colors hover:border-action-500 hover:bg-info-bg/50">
            <span className="flex min-w-0 items-center gap-2.5 text-muted">
              <FileText
                className="h-4 w-4 shrink-0 text-action-500"
                aria-hidden="true"
              />
              <span className="truncate font-medium text-foreground">
                {selectedFileName ??
                  "Choisir un fichier (PDF, DOCX, image, TXT)"}
              </span>
            </span>
            <span className="shrink-0 rounded-full border border-border-strong bg-white px-3 py-1 text-xs font-medium text-foreground">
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

          <div className="flex items-center justify-end gap-2.5 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={uploading}
              className="btn-secondary"
            >
              Annuler
            </button>
            <LoadingButton
              type="submit"
              loading={uploading}
              loadingText="Import en cours…"
              leftIcon={<Upload className="h-4 w-4" aria-hidden="true" />}
              variant="primary"
            >
              Importer
            </LoadingButton>
          </div>
        </form>
      </AppModal>

      <ConfirmModal
        open={Boolean(confirmRevoke)}
        onClose={() => !actionBusy && setConfirmRevoke(null)}
        loading={actionBusy}
        confirmVariant="danger"
        confirmLabel="Révoquer le partage"
        title="Révoquer l'accès à ce document ?"
        description={
          confirmRevoke
            ? `Le client ne pourra plus consulter ni télécharger « ${confirmRevoke.title} ».`
            : ""
        }
        onConfirm={async () => {
          if (!confirmRevoke) return;
          setActionBusy(true);
          await toggleDocumentShareAction(
            confirmRevoke.id,
            confirmRevoke.clientId,
            false
          );
          setActionBusy(false);
          setConfirmRevoke(null);
          playFeedbackSound("info");
          setFeedback({
            tone: "success",
            message: "Partage révoqué avec succès.",
          });
          router.refresh();
        }}
      />
    </div>
  );
}
