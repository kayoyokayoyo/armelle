"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Newspaper, Save } from "lucide-react";
import {
  updateBlogPostStatusAction,
  upsertBlogPostAction,
} from "@/app/espace-avocat/doc-blog-actions";
import {
  EmptyBlock,
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  SuccessModal,
  formatDateFr,
} from "@/components/private/ui";
import { WordEditor } from "@/components/ui/word-editor";

const STATUS_LABELS: Record<string, { label: string; tone: "success" | "warning" | "neutral" }> = {
  published: { label: "Publié", tone: "success" },
  draft: { label: "Brouillon", tone: "warning" },
  scheduled: { label: "Programmé", tone: "neutral" },
  unpublished: { label: "Dépublié", tone: "neutral" },
};

export function BlogAdminManager({
  posts,
  categories,
}: {
  posts: Array<{
    id: string;
    slug: string;
    title: string;
    status: string;
    published_at: string | null;
    created_at: string;
    blog_categories: { name: string } | null;
  }>;
  categories: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);
  const [body, setBody] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [busyPostId, setBusyPostId] = React.useState<string | null>(null);

  return (
    <div className="space-y-6">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}

      <Panel
        title="Rédiger une publication"
        description="Utilisez l'éditeur enrichi pour structurer vos articles, titres, citations, listes, liens et tableaux."
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const formData = new FormData(form);
            formData.set("body", body);
            const titleValue = String(formData.get("title") ?? "").trim();
            const excerptValue = String(formData.get("excerpt") ?? "").trim();
            formData.set("seo_title", titleValue);
            formData.set("seo_description", excerptValue);
            setSubmitting(true);
            setFeedback(null);
            try {
              const res = await upsertBlogPostAction(formData);
              if (res.ok) {
                form.reset();
                setBody("");
                setSuccessMessage(res.message);
                router.refresh();
              } else {
                setFeedback({ tone: "error", message: res.message });
              }
            } finally {
              setSubmitting(false);
            }
          }}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="post-title"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-950"
              >
                Titre de l&apos;article *
              </label>
              <input
                id="post-title"
                name="title"
                required
                placeholder="Ex. : Comprendre les enjeux du droit minier au Lualaba"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>
            <div>
              <label
                htmlFor="post-category"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-950"
              >
                Catégorie
              </label>
              <select
                id="post-category"
                name="category_id"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-950 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              >
                <option value="">Sans catégorie</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="post-excerpt"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-950"
            >
              Résumé court *
            </label>
            <input
              id="post-excerpt"
              name="excerpt"
              required
              placeholder="Résumé affiché sur la page Actualités"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
            />
          </div>

          <WordEditor
            name="body"
            label="Contenu de l'article"
            value={body}
            onChange={setBody}
            placeholder="Rédigez votre article avec la mise en forme souhaitée (titres, gras, listes, citations, tableaux, liens…)"
            minHeight="320px"
          />

          <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:w-64">
              <label
                htmlFor="post-status"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-950"
              >
                Statut
              </label>
              <select
                id="post-status"
                name="status"
                defaultValue="draft"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-950 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              >
                <option value="draft">Brouillon</option>
                <option value="published">Publier immédiatement</option>
                <option value="scheduled">Programmé</option>
              </select>
            </div>

            <LoadingButton
              type="submit"
              loading={submitting}
              loadingText="Enregistrement..."
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              Enregistrer l&apos;article
            </LoadingButton>
          </div>
        </form>
      </Panel>

      <Panel title={`Publications (${posts.length})`}>
        {posts.length === 0 ? (
          <EmptyBlock
            icon={<Newspaper className="h-5 w-5" aria-hidden="true" />}
            title="Aucun article enregistré"
            description="Les articles que vous rédigez apparaîtront dans cette liste."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {posts.map((p) => {
              const statusMeta = STATUS_LABELS[p.status] ?? {
                label: p.status,
                tone: "neutral" as const,
              };
              const isBusy = busyPostId === p.id;
              return (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-950">
                      {p.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {p.blog_categories?.name ?? "Sans catégorie"} · /{p.slug}{" "}
                      · {formatDateFr(p.published_at || p.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <StatusBadge
                      label={statusMeta.label}
                      tone={statusMeta.tone}
                    />
                    {p.status !== "published" ? (
                      <LoadingButton
                        type="button"
                        size="sm"
                        variant="secondary"
                        loading={isBusy}
                        onClick={async () => {
                          setBusyPostId(p.id);
                          try {
                            await updateBlogPostStatusAction(p.id, "published");
                            router.refresh();
                          } finally {
                            setBusyPostId(null);
                          }
                        }}
                        className="border-[#b7dccb] bg-[#eef7f3] text-[#1b6b4b] hover:bg-[#ddf0e7]"
                      >
                        Publier
                      </LoadingButton>
                    ) : (
                      <LoadingButton
                        type="button"
                        size="sm"
                        variant="secondary"
                        loading={isBusy}
                        onClick={async () => {
                          setBusyPostId(p.id);
                          try {
                            await updateBlogPostStatusAction(p.id, "unpublished");
                            router.refresh();
                          } finally {
                            setBusyPostId(null);
                          }
                        }}
                      >
                        Dépublier
                      </LoadingButton>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      <SuccessModal
        open={Boolean(successMessage)}
        onClose={() => setSuccessMessage(null)}
        title="Article enregistré"
        message={successMessage ?? "La publication a bien été enregistrée."}
        confirmLabel="Parfait"
      />
    </div>
  );
}
