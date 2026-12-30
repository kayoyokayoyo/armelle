"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit3, Newspaper } from "lucide-react";
import { updateBlogPostStatusAction } from "@/app/espace-avocat/doc-blog-actions";
import {
  EmptyBlock,
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";

const STATUS_LABELS: Record<string, { label: string; tone: "success" | "warning" | "neutral" }> = {
  published: { label: "Publié", tone: "success" },
  draft: { label: "Brouillon", tone: "warning" },
  scheduled: { label: "Programmé", tone: "neutral" },
  unpublished: { label: "Dépublié", tone: "neutral" },
};

export function BlogAdminManager({
  posts,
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
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [busyPostId, setBusyPostId] = React.useState<string | null>(null);

  return (
    <div className="space-y-5">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}
      <Panel title={`Publications (${posts.length})`}>
        {posts.length === 0 ? (
          <EmptyBlock
            icon={<Newspaper className="h-5 w-5" aria-hidden="true" />}
            title="Aucun article enregistré"
            description="Créez un article pour le publier dans la rubrique Actualités."
            action={
              <Link href="/espace-avocat/actualites/nouveau" className="btn-primary">
                Rédiger un article
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {posts.map((post) => {
              const statusMeta = STATUS_LABELS[post.status] ?? {
                label: post.status,
                tone: "neutral" as const,
              };
              const isBusy = busyPostId === post.id;

              return (
                <article
                  key={post.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-950">
                      {post.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {post.blog_categories?.name ?? "Sans catégorie"} · /{post.slug} ·{" "}
                      {formatDateFr(post.published_at || post.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
                    <Link
                      href={`/espace-avocat/actualites/${post.id}/modifier`}
                      className="btn-secondary"
                    >
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                      Modifier
                    </Link>
                    <LoadingButton
                      type="button"
                      size="sm"
                      variant="secondary"
                      loading={isBusy}
                      onClick={async () => {
                        setBusyPostId(post.id);
                        setFeedback(null);
                        try {
                          const nextStatus =
                            post.status === "published" ? "unpublished" : "published";
                          const result = await updateBlogPostStatusAction(post.id, nextStatus);
                          if (!result.ok) {
                            setFeedback({ tone: "error", message: result.message });
                            return;
                          }
                          setFeedback({ tone: "success", message: result.message });
                          router.refresh();
                        } finally {
                          setBusyPostId(null);
                        }
                      }}
                    >
                      {post.status === "published" ? "Dépublier" : "Publier"}
                    </LoadingButton>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
