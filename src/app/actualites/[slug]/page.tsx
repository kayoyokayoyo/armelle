import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { ArticleCard } from "@/components/blog/article-card";
import { ShareButtons } from "@/components/blog/share-buttons";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";
import { formatFrenchDate, getSiteUrl } from "@/lib/utils";
import { getArticleBySlug, getRelatedArticles } from "@/services/articles";
import { sanitizeEditorialHtml } from "@/lib/security/sanitize-editorial-html";

interface ArticleDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ArticleDetailPageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    return buildPageMetadata({
      title: "Article introuvable",
      description: "Cet article n'est pas disponible.",
      path: `/actualites/${slug}`,
    });
  }
  return buildPageMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/actualites/${article.slug}`,
    type: "article",
    publishedTime: article.publishedAt,
    ogImage: article.coverImage.src,
  });
}

export default async function ArticleDetailPage({
  params,
}: ArticleDetailPageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const related = await getRelatedArticles(article.slug, article.category, 2);
  const articleUrl = `${getSiteUrl()}/actualites/${article.slug}`;

  return (
    <article className="bg-white pt-[112px] pb-20 sm:pt-[132px] sm:pb-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Breadcrumbs
          items={[
            { label: "Accueil", href: "/" },
            { label: "Actualités", href: "/actualites" },
            { label: article.category },
          ]}
          className="mb-8"
        />

        <header>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="rounded-md bg-blue-50 px-2.5 py-1 text-gold-600">
              {article.category}
            </span>
            <time dateTime={article.publishedAt} className="text-slate-500 font-medium">
              {formatFrenchDate(article.publishedAt)}
            </time>
            <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {article.readingTimeMinutes} min de lecture
            </span>
          </div>

          <h1 className="mt-5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] text-navy-950">
            {article.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            {article.excerpt}
          </p>

        </header>

        <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
          <Image
            src={article.coverImage.src}
            alt={article.coverImage.alt}
            fill
            unoptimized
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>

        <div className="prose-editorial mt-12">
          {article.content.map((block, index) => {
            if (block.type === "html") {
              return (
                <div
                  key={index}
                  dangerouslySetInnerHTML={{ __html: sanitizeEditorialHtml(block.html) }}
                />
              );
            }
            if (block.type === "paragraph") {
              if (/<\/?[a-z][^>]*>/i.test(block.text)) {
                return (
                  <div
                    key={index}
                    dangerouslySetInnerHTML={{ __html: sanitizeEditorialHtml(block.text) }}
                  />
                );
              }
              return <p key={index}>{block.text}</p>;
            }
            if (block.type === "heading") {
              return block.level === 2 ? (
                <h2 key={index}>{block.text}</h2>
              ) : (
                <h3 key={index}>{block.text}</h3>
              );
            }
            if (block.type === "quote") {
              return (
                <blockquote key={index}>
                  <p>{block.text}</p>
                  {block.attribution && (
                    <footer className="mt-3 font-sans text-xs font-semibold not-italic uppercase tracking-wider text-slate-500">
                      — {block.attribution}
                    </footer>
                  )}
                </blockquote>
              );
            }
            if (block.type === "list") {
              return (
                <ul key={index}>
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              );
            }
            return (
              <figure key={index} className="my-10">
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <Image
                    src={block.src}
                    alt={block.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 896px"
                    className="object-cover"
                  />
                </div>
                {block.caption && (
                  <figcaption className="mt-3 text-xs text-slate-500">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>

        <div className="editorial-rule mt-14" />

        <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <ShareButtons title={article.title} url={articleUrl} />
          <Link
            href="/actualites"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy-950 transition-colors hover:border-gold-500 hover:text-gold-600"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour aux actualités</span>
          </Link>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-slate-200 pt-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-950 mb-8">
              À lire également
            </h2>
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
              {related.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
