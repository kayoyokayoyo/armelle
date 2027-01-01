import { ARTICLES_DATA } from "@/content/articles";
import { MEDIA_ASSETS } from "@/content/site";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { Article, ArticleBlock, ArticleQueryParams, PaginatedArticles } from "@/types/content";

function withAssetVersion(url: string, version?: string | null): string {
  if (!version || !url) return url;
  if (/[?&](v|token)=/.test(url)) return url;
  const parsed = new Date(version).getTime();
  if (!Number.isFinite(parsed)) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}v=${parsed}`;
}

/**
 * Couche de service publique pour les actualités juridiques.
 * Lit les articles publiés dans Supabase (`blog_posts`) lorsque configuré,
 * avec repli silencieux vers `ARTICLES_DATA`.
 */
async function getPublicArticles(): Promise<Article[]> {
  try {
    const admin = createSupabaseAdminClient();
    if (admin) {
      const { data, error } = await admin
        .from("blog_posts")
        .select(
          "id, slug, title, excerpt, content_blocks, cover_image_url, cover_image_alt, reading_time_minutes, published_at, created_at, updated_at, blog_categories(name)"
        )
        .eq("status", "published")
        .order("published_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map((row) => {
          const catRel = row.blog_categories as unknown as { name?: string } | null;
          return {
            id: row.id,
            slug: row.slug,
            title: row.title,
            excerpt: row.excerpt,
            category: catRel?.name ?? "Actualités",
            publishedAt: row.published_at || row.created_at,
            readingTimeMinutes: row.reading_time_minutes || 4,
            coverImage: {
              src: row.cover_image_url
                ? withAssetVersion(row.cover_image_url, row.updated_at || row.published_at || row.created_at)
                : MEDIA_ASSETS.editorialDesk.src,
              alt: row.cover_image_alt || row.title,
            },
            author: {
              name: "KMA Légal",
              role: "Barreau du Lualaba",
            },
            status: "published",
            content: (Array.isArray(row.content_blocks) ? row.content_blocks : []) as ArticleBlock[],
          };
        });
      }
    }
  } catch {
    // Repli vers la source locale si la base n'est pas encore accessible.
  }

  return ARTICLES_DATA.filter((article) => article.status === "published").sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export async function getPublishedArticles(
  params: ArticleQueryParams = {}
): Promise<PaginatedArticles> {
  const allPublished = await getPublicArticles();
  const categories = Array.from(new Set(allPublished.map((a) => a.category))).sort((a, b) =>
    a.localeCompare(b, "fr")
  );

  const pageSize = Math.max(1, Math.min(params.pageSize ?? 6, 24));
  const rawCategory = params.category?.trim();
  const rawQuery = params.query?.trim().toLowerCase();

  let filtered = allPublished;

  if (rawCategory && rawCategory !== "toutes") {
    filtered = filtered.filter(
      (article) => article.category.toLowerCase() === rawCategory.toLowerCase()
    );
  }

  if (rawQuery) {
    filtered = filtered.filter((article) => {
      const haystack = [
        article.title,
        article.excerpt,
        article.category,
        ...(article.tags ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(rawQuery);
    });
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.max(1, Math.min(params.page ?? 1, totalPages));
  const start = (page - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
    categories,
  };
}

export async function getLatestArticles(limit = 3): Promise<Article[]> {
  return (await getPublicArticles()).slice(0, limit);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  return (await getPublicArticles()).find((article) => article.slug === slug) ?? null;
}

export async function getRelatedArticles(
  currentSlug: string,
  category: string,
  limit = 2
): Promise<Article[]> {
  const others = (await getPublicArticles()).filter((a) => a.slug !== currentSlug);
  const sameCategory = others.filter((a) => a.category === category);
  const rest = others.filter((a) => a.category !== category);
  return [...sameCategory, ...rest].slice(0, limit);
}
