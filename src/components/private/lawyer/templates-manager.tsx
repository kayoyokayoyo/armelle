"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileDown, FileStack } from "lucide-react";
import {
  createDocumentTemplateAction,
  generateDocumentAction,
  validateGenerationAction,
} from "@/app/espace-avocat/doc-blog-actions";
import {
  EmptyBlock,
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  formatDateFr,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/private/ui";

export function TemplatesManager({
  templates,
  generations,
  cases,
}: {
  templates: Array<{
    id: string;
    name: string;
    category: string;
    content_template: string | null;
    variables_schema: unknown;
  }>;
  generations: Array<{
    id: string;
    title: string;
    status: string;
    created_at: string;
    rendered_content: string | null;
  }>;
  cases: Array<{ id: string; reference: string; title: string }>;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [selectedTpl, setSelectedTpl] = React.useState<string>("");
  const [busyTpl, setBusyTpl] = React.useState(false);
  const [busyGen, setBusyGen] = React.useState(false);

  return (
    <div className="space-y-6">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel
          title="Créer un modèle réutilisable"
          description="Bibliothèque de courriers et actes avec variables dynamiques."
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              setBusyTpl(true);
              setFeedback(null);
              const res = await createDocumentTemplateAction(
                new FormData(form)
              );
              setBusyTpl(false);
              setFeedback({
                tone: res.ok ? "success" : "error",
                message: res.message,
              });
              if (res.ok) {
                form.reset();
                router.refresh();
              }
            }}
            className="space-y-3.5"
          >
            <input
              name="name"
              required
              placeholder="Ex : Mise en demeure standard"
              className={inputClass}
            />
            <input
              name="category"
              defaultValue="courrier"
              placeholder="Catégorie"
              className={inputClass}
            />
            <input
              name="variables"
              placeholder="Variables (ex : client_nom, date, objet)"
              className={inputClass}
            />
            <textarea
              name="content_template"
              rows={5}
              placeholder="Corps du modèle avec variables {{client_nom}}, {{date}}, {{objet}}…"
              className={textareaClass}
            />
            <div className="flex justify-end pt-1">
              <LoadingButton
                type="submit"
                loading={busyTpl}
                loadingText="Enregistrement…"
                className="btn-brand"
              >
                Enregistrer le modèle
              </LoadingButton>
            </div>
          </form>
        </Panel>

        <Panel
          title="Générer un document à relire"
          description="Prévisualisez et validez avant export PDF."
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              setBusyGen(true);
              setFeedback(null);
              const res = await generateDocumentAction(new FormData(form));
              setBusyGen(false);
              setFeedback({
                tone: res.ok ? "success" : "error",
                message: res.message,
              });
              if (res.ok) {
                form.reset();
                router.refresh();
              }
            }}
            className="space-y-3.5"
          >
            <select
              name="template_id"
              value={selectedTpl}
              onChange={(e) => setSelectedTpl(e.target.value)}
              className={selectClass}
            >
              <option value="">Document libre (sans modèle)</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <input
              name="title"
              required
              placeholder="Titre du document généré *"
              className={inputClass}
            />
            <select name="case_id" className={selectClass}>
              <option value="">Sans dossier lié</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.reference} — {c.title}
                </option>
              ))}
            </select>
            <textarea
              name="rendered_content"
              rows={5}
              placeholder="Texte à prévisualiser / ajuster avant validation finale…"
              className={textareaClass}
            />
            <div className="flex justify-end pt-1">
              <LoadingButton
                type="submit"
                loading={busyGen}
                loadingText="Génération…"
                className="btn-primary"
              >
                Générer pour relecture
              </LoadingButton>
            </div>
          </form>
        </Panel>
      </div>

      <Panel title={`Historique des générations (${generations.length})`}>
        {generations.length === 0 ? (
          <EmptyBlock
            icon={<FileStack className="h-5 w-5" aria-hidden="true" />}
            title="Aucun document généré"
            description="Les documents générés apparaîtront ici pour relecture et export PDF."
          />
        ) : (
          <div className="divide-y divide-border-subtle">
            {generations.map((g) => (
              <div
                key={g.id}
                className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {g.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-soft">
                    {formatDateFr(g.created_at, true)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <StatusBadge
                    label={g.status === "validated" ? "Validé" : "En relecture"}
                    tone={g.status === "validated" ? "success" : "warning"}
                  />
                  {g.status !== "validated" && (
                    <button
                      type="button"
                      onClick={async () => {
                        await validateGenerationAction(g.id);
                        router.refresh();
                      }}
                      className="btn-secondary"
                    >
                      <CheckCircle2
                        className="h-4 w-4 text-success"
                        aria-hidden="true"
                      />
                      <span>Valider</span>
                    </button>
                  )}
                  <a
                    href={`/api/generations/${g.id}/export?format=pdf`}
                    className="btn-secondary"
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    <span>PDF</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
