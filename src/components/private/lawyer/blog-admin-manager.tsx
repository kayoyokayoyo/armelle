"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit3, Newspaper } from "lucide-react";
import { updateBlogPostStatusAction } from "@/app/espace-avocat/doc-blog-actions";
import {
  ClickableTableRow,
  DataTableToolbar,
} from "@/components/private/data-table-toolbar";
import {
  EmptyBlock,
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  UnderlineTabs,
  formatDateFr,
  tableHeadClass,
} from "@/components/private/ui";

const STATUS_LABELS: Record<
  string,
  { label: string; tone: "success" | "warning" | "neutral" }
> = {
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
  const [search, setSearch] = React.useState("");
  const [statusTab, setStatusTab] = React.useState<
    "all" | "published" | "draft" | "unpublished"
  >("all");

  const counts = React.useMemo(
    () => ({
      all: posts.length,
      published: posts.filter((p) => p.status === "published").length,
      draft: posts.filter((p) => p.status === "draft").length,
      unpublished: posts.filter((p) => p.status === "unpublished").length,
    }),
    [posts]
  );

  const filteredPosts = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      if (statusTab !== "all" && post.status !== statusTab) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        (post.blog_categories?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [posts, search, statusTab]);

  return (
    <div className="space-y-6">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}
      <Panel contentClassName="p-0 sm:p-0">
        <div className="px-5 pt-4 sm:px-6">
          <UnderlineTabs
            activeKey={statusTab}
            onChange={setStatusTab}
            tabs={[
              { key: "all", label: "Tous", count: counts.all },
              { key: "published", label: "Publiés", count: counts.published },
              { key: "draft", label: "Brouillons", count: counts.draft },
              {
                key: "unpublished",
                label: "Dépubliés",
                count: counts.unpublished,
              },
            ]}
          />
        </div>

        <DataTableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Rechercher par titre, slug ou catégorie…"
          resultCount={filteredPosts.length}
          resultLabel="article"
          onReset={() => {
            setSearch("");
            setStatusTab("all");
          }}
        />

        {filteredPosts.length === 0 ? (
          <div className="p-6">
            <EmptyBlock
              icon={<Newspaper className="h-5 w-5" aria-hidden="true" />}
              title="Aucun article trouvé"
              description="Créez un article ou ajustez votre recherche."
              action={
                <Link
                  href="/espace-avocat/actualites/nouveau"
                  className="btn-primary"
                >
                  Rédiger un article
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto bg-white">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className={tableHeadClass}>
                <tr>
                  <th className="py-3 pl-5 pr-4 whitespace-nowrap sm:pl-6">
                    Titre
                  </th>
                  <th className="py-3 pr-4 whitespace-nowrap">Catégorie</th>
                  <th className="py-3 pr-4 whitespace-nowrap">Statut</th>
                  <th className="py-3 pr-4 whitespace-nowrap">Date</th>
                  <th className="py-3 pr-5 text-right whitespace-nowrap sm:pr-6">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredPosts.map((post) => {
                  const statusMeta = STATUS_LABELS[post.status] ?? {
                    label: post.status,
                    tone: "neutral" as const,
                  };
                  const isBusy = busyPostId === post.id;

                  return (
                    <ClickableTableRow
                      key={post.id}
                      href={`/espace-avocat/actualites/${post.id}/modifier`}
                    >
                      <td className="max-w-[280px] py-3.5 pl-5 pr-4 sm:pl-6">
                        <Link
                          href={`/espace-avocat/actualites/${post.id}/modifier`}
                          className="block truncate font-semibold text-[#18293A] hover:text-[#2E68A6]"
                        >
                          {post.title}
                        </Link>
                        <p className="truncate font-mono text-[0.7rem] text-[#64748B]">
                          /{post.slug}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#4A5A6B] whitespace-nowrap">
                        {post.blog_categories?.name ?? "Sans catégorie"}
                      </td>
                      <td className="py-3.5 pr-4 whitespace-nowrap">
                        <StatusBadge
                          label={statusMeta.label}
                          tone={statusMeta.tone}
                        />
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#64748B] whitespace-nowrap">
                        {formatDateFr(post.published_at || post.created_at)}
                      </td>
                      <td className="py-3.5 pr-5 sm:pr-6">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/espace-avocat/actualites/${post.id}/modifier`}
                            className="btn-secondary"
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                            <span>Modifier</span>
                          </Link>
                          <LoadingButton
                            type="button"
                            loading={isBusy}
                            loadingText="Mise à jour…"
                            className="btn-secondary"
                            onClick={async () => {
                              setBusyPostId(post.id);
                              setFeedback(null);
                              try {
                                const nextStatus =
                                  post.status === "published"
                                    ? "unpublished"
                                    : "published";
                                const result = await updateBlogPostStatusAction(
                                  post.id,
                                  nextStatus
                                );
                                if (!result.ok) {
                                  setFeedback({
                                    tone: "error",
                                    message: result.message,
                                  });
                                  return;
                                }
                                setFeedback({
                                  tone: "success",
                                  message: result.message,
                                });
                                router.refresh();
                              } finally {
                                setBusyPostId(null);
                              }
                            }}
                          >
                            {post.status === "published"
                              ? "Dépublier"
                              : "Publier"}
                          </LoadingButton>
                        </div>
                      </td>
                    </ClickableTableRow>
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
