"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileDown } from "lucide-react";
import {
  createDocumentTemplateAction,
  generateDocumentAction,
  validateGenerationAction,
} from "@/app/espace-avocat/doc-blog-actions";
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";

export function TemplatesManager({
  templates,
  generations,
  cases,
}: {
  templates: Array<{ id: string; name: string; category: string; content_template: string | null; variables_schema: unknown }>;
  generations: Array<{ id: string; title: string; status: string; created_at: string; rendered_content: string | null }>;
  cases: Array<{ id: string; reference: string; title: string }>;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [selectedTpl, setSelectedTpl] = React.useState<string>("");

  return (
    <div className="space-y-6">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await createDocumentTemplateAction(new FormData(e.currentTarget));
            setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
            if (res.ok) {
              e.currentTarget.reset();
              router.refresh();
            }
          }}
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-sm font-semibold text-navy-950">Créer un modèle réutilisable</h2>
          <input name="name" required placeholder="Ex: Mise en demeure standard" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input name="category" defaultValue="courrier" placeholder="Catégorie" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input name="variables" placeholder="Variables séparées par virgule (ex: client_nom, date, objet)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <textarea
            name="content_template"
            rows={5}
            placeholder="Corps du modèle avec variables {{client_nom}}, {{date}}, {{objet}}..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white">
            Enregistrer le modèle
          </button>
        </form>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await generateDocumentAction(new FormData(e.currentTarget));
            setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
            if (res.ok) {
              e.currentTarget.reset();
              router.refresh();
            }
          }}
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-sm font-semibold text-navy-950">Générer un document à relire</h2>
          <select
            name="template_id"
            value={selectedTpl}
            onChange={(e) => setSelectedTpl(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Document libre (sans modèle)</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <input name="title" required placeholder="Titre du document généré *" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select name="case_id" className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Sans dossier lié</option>
            {cases.map((c) => <option key={c.id} value={c.id}>{c.reference} — {c.title}</option>)}
          </select>
          <textarea
            name="rendered_content"
            rows={4}
            placeholder="Texte à prévisualiser / ajuster avant validation finale..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-xl bg-gold-500 px-4 py-2 text-xs font-semibold text-white">
            Générer pour relecture
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold text-navy-950">Historique des générations</h2>
        {generations.length === 0 ? (
          <p className="text-xs text-slate-500">Aucun document généré pour le moment.</p>
        ) : (
          <div className="space-y-2.5">
            {generations.map((g) => (
              <div key={g.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3">
                <div>
                  <p className="text-sm font-semibold text-navy-950">{g.title}</p>
                  <p className="text-xs text-slate-500">{formatDateFr(g.created_at, true)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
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
                      className="inline-flex items-center gap-1 rounded-xl border border-[#b7dccb] bg-[#eef7f3] px-2.5 py-1 text-xs font-semibold text-[#1b6b4b]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Valider
                    </button>
                  )}
                  <a
                    href={`/api/generations/${g.id}/export?format=pdf`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50"
                  >
                    <FileDown className="h-3.5 w-3.5" /> PDF
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
