"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus, Save, Upload } from "lucide-react";
import type { BlogPostStatus } from "@/types/private";
import { upsertBlogPostAction } from "@/app/espace-avocat/doc-blog-actions";
import {
  FeedbackBanner,
  LoadingButton,
  Panel,
  SuccessModal,
} from "@/components/private/ui";
import { WordEditor } from "@/components/ui/word-editor";
import { sanitizeEditorialHtml } from "@/lib/security/sanitize-editorial-html";

type BlogPostDraft = {
  id: string;
  title: string;
  excerpt: string;
  content_blocks: unknown;
  category_id: string | null;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  status: BlogPostStatus;
};

function getInitialBody(blocks: unknown): string {
  if (!Array.isArray(blocks)) return "";
  const html = blocks
    .map((block) => {
      if (!block || typeof block !== "object") return "";
      const value = block as Record<string, unknown>;
      if (value.type === "html" && typeof value.html === "string") return value.html;
      if (value.type === "paragraph" && typeof value.text === "string") return value.text;
      if (value.type === "heading" && typeof value.text === "string") {
        const tag = value.level === 3 ? "h3" : "h2";
        return `<${tag}>${value.text}</${tag}>`;
      }
      if (value.type === "quote" && typeof value.text === "string") {
        return `<blockquote><p>${value.text}</p></blockquote>`;
      }
      if (value.type === "list" && Array.isArray(value.items)) {
        return `<ul>${value.items
          .filter((item): item is string => typeof item === "string")
          .map((item) => `<li>${item}</li>`)
          .join("")}</ul>`;
      }
      return "";
    })
    .filter(Boolean)
    .join("");
  return sanitizeEditorialHtml(html);
}

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-action-500 focus:outline-none focus:ring-2 focus:ring-action-500/15";
const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-950";

export function BlogPostEditor({
  post,
  categories,
}: {
  post?: BlogPostDraft;
  categories: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [body, setBody] = React.useState(() => getInitialBody(post?.content_blocks));
  const [coverUrl, setCoverUrl] = React.useState(post?.cover_image_url ?? "");
  const [uploadingCover, setUploadingCover] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  async function uploadCover(file: File) {
    setUploadingCover(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/actualites/couverture", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as {
        ok?: boolean;
        url?: string;
        message?: string;
      };
      if (!response.ok || !result.ok || !result.url) {
        setFeedback({
          tone: "error",
          message: result.message ?? "La couverture n'a pas pu être téléversée.",
        });
        return;
      }
      setCoverUrl(result.url);
      setFeedback({ tone: "success", message: "Image de couverture ajoutée." });
    } catch {
      setFeedback({
        tone: "error",
        message: "Une erreur est survenue pendant l'envoi de l'image.",
      });
    } finally {
      setUploadingCover(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}
      <Panel
        title={post ? "Modifier la publication" : "Nouvelle publication"}
        description="Rédigez le contenu, choisissez sa couverture et enregistrez-le en brouillon ou publiez-le."
        action={
          <Link href="/espace-avocat/actualites" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Liste des publications
          </Link>
        }
      >
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const formData = new FormData(form);
            formData.set("body", body);
            if (post) formData.set("post_id", post.id);
            const title = String(formData.get("title") ?? "").trim();
            const excerpt = String(formData.get("excerpt") ?? "").trim();
            formData.set("seo_title", title);
            formData.set("seo_description", excerpt);

            setSubmitting(true);
            setFeedback(null);
            try {
              const result = await upsertBlogPostAction(formData);
              if (!result.ok) {
                setFeedback({ tone: "error", message: result.message });
                return;
              }
              setSuccessMessage(result.message);
              router.refresh();
            } finally {
              setSubmitting(false);
            }
          }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="post-title" className={labelClass}>
                Titre de l&apos;article *
              </label>
              <input
                id="post-title"
                name="title"
                required
                defaultValue={post?.title}
                placeholder="Ex. : Comprendre les enjeux du droit minier au Lualaba"
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="post-category" className={labelClass}>
                Catégorie
              </label>
              <select
                id="post-category"
                name="category_id"
                defaultValue={post?.category_id ?? ""}
                className={fieldClass}
              >
                <option value="">Sans catégorie</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="post-excerpt" className={labelClass}>
              Résumé court *
            </label>
            <textarea
              id="post-excerpt"
              name="excerpt"
              required
              rows={3}
              defaultValue={post?.excerpt}
              placeholder="Résumé affiché sur la page Actualités"
              className={fieldClass}
            />
          </div>

          <section aria-labelledby="cover-title" className="space-y-3">
            <div>
              <h3 id="cover-title" className="text-sm font-bold text-navy-950">
                Image de couverture
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                JPG, PNG ou WebP, jusqu&apos;à 8 Mo. Cette image illustrera la page publique.
              </p>
            </div>
            <input
              type="hidden"
              name="cover_image_url"
              value={coverUrl}
            />
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
              <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center transition-colors hover:border-action-500 hover:bg-blue-50/50">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-action-500 shadow-sm">
                  {uploadingCover ? (
                    <Upload className="h-5 w-5 animate-pulse" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <span className="text-sm font-semibold text-navy-950">
                  {uploadingCover ? "Envoi en cours…" : "Choisir une image"}
                </span>
                <span className="text-xs text-slate-500">Sélectionnez un fichier depuis votre appareil</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingCover}
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    if (file) void uploadCover(file);
                    event.currentTarget.value = "";
                  }}
                />
              </label>
              {coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverUrl}
                  alt={post?.cover_image_alt || "Aperçu de la couverture"}
                  className="h-36 w-full rounded-xl border border-slate-200 bg-slate-100 object-cover"
                />
              ) : (
                <div className="flex h-36 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500">
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  L&apos;aperçu de la couverture apparaîtra ici
                </div>
              )}
            </div>
            <div>
              <label htmlFor="cover-alt" className={labelClass}>
                Texte alternatif de l&apos;image
              </label>
              <input
                id="cover-alt"
                name="cover_image_alt"
                defaultValue={post?.cover_image_alt ?? ""}
                placeholder="Décrivez brièvement l'image"
                className={fieldClass}
              />
            </div>
          </section>

          <WordEditor
            name="body"
            label="Contenu de l'article"
            value={body}
            onChange={setBody}
            placeholder="Rédigez votre article avec la mise en forme souhaitée (titres, gras, listes, citations, tableaux, liens…)"
            minHeight="360px"
          />

          <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <label htmlFor="post-status" className={labelClass}>
                Statut
              </label>
              <select
                id="post-status"
                name="status"
                defaultValue={post?.status ?? "draft"}
                className={fieldClass}
              >
                <option value="draft">Brouillon</option>
                <option value="published">Publier immédiatement</option>
                <option value="scheduled">Programmé</option>
                <option value="unpublished">Dépublié</option>
              </select>
            </div>
            <LoadingButton
              type="submit"
              loading={submitting}
              loadingText="Enregistrement..."
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              {post ? "Enregistrer les modifications" : "Enregistrer l'article"}
            </LoadingButton>
          </div>
        </form>
      </Panel>
      <SuccessModal
        open={Boolean(successMessage)}
        onClose={() => {
          setSuccessMessage(null);
          router.push("/espace-avocat/actualites");
        }}
        title={post ? "Publication mise à jour" : "Article enregistré"}
        message={successMessage ?? "La publication a bien été enregistrée."}
        confirmLabel="Retour aux publications"
      />
    </div>
  );
}
