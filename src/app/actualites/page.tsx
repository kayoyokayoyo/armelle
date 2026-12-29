import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArticleCard } from "@/components/blog/article-card";
import { NewsFilters } from "@/components/blog/news-filters";
import { CtaBanner } from "@/components/sections/cta-banner";
import { PageHero } from "@/components/ui/page-hero";
import { MEDIA_ASSETS, SITE_IDENTITY } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedArticles } from "@/services/articles";

export const metadata = buildPageMetadata({
  title: "Actualités et publications",
  description: `Notes d'éclairage et publications juridiques de ${SITE_IDENTITY.leadLawyer} — Avocat au ${SITE_IDENTITY.barAssociation}.`,
  path: "/actualites",
});

interface ActualitesPageProps {
  searchParams: Promise<{
    categorie?: string;
    q?: string;
    page?: string;
  }>;
}

export default async function ActualitesPage({ searchParams }: ActualitesPageProps) {
  const params = await searchParams;
  const activeCategory = params.categorie?.trim() || "toutes";
  const query = params.q?.trim() || "";
  const pageNumber = Number.parseInt(params.page ?? "1", 10) || 1;

  const result = await getPublishedArticles({
    category: activeCategory,
    query,
    page: pageNumber,
    pageSize: 6,
  });

  const hasFilters = activeCategory !== "toutes" || query.length > 0;
  const hasAnyPublished = result.total > 0 || result.categories.length > 0;

  return (
    <>
      <PageHero
        eyebrow="Publications"
        title="Actualités juridiques"
        description={`Notes d'éclairage, réflexions et publications de ${SITE_IDENTITY.leadLawyer}.`}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Actualités" },
        ]}
      />

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          {hasAnyPublished && (
            <NewsFilters
              categories={result.categories}
              activeCategory={activeCategory}
              initialQuery={query}
            />
          )}

          {result.items.length > 0 ? (
            <>
              <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                {result.items.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>

              {result.totalPages > 1 && (
                <nav
                  aria-label="Pagination des articles"
                  className="mt-14 flex items-center justify-center gap-2 border-t border-slate-200 pt-10"
                >
                  {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                    (num) => {
                      const sp = new URLSearchParams();
                      if (activeCategory !== "toutes") sp.set("categorie", activeCategory);
                      if (query) sp.set("q", query);
                      sp.set("page", String(num));
                      const isCurrent = num === result.page;
                      return (
                        <Link
                          key={num}
                          href={`/actualites?${sp.toString()}`}
                          aria-current={isCurrent ? "page" : undefined}
                          className={
                            isCurrent
                              ? "inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-950 text-xs font-semibold text-white"
                              : "inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-medium text-navy-950 hover:border-gold-500 hover:text-gold-600"
                          }
                        >
                          {num}
                        </Link>
                      );
                    }
                  )}
                </nav>
              )}
            </>
          ) : (
            <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-[#f8fafc] lg:grid-cols-12 lg:items-center">
              <div className="relative aspect-[16/10] bg-slate-100 lg:col-span-6">
                <Image
                  src={MEDIA_ASSETS.editorialDesk}
                  alt="Espace de rédaction juridique"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-8 sm:p-10 lg:col-span-6">
                <p className="eyebrow text-gold-600">
                  {hasFilters ? "Aucun résultat" : "Publications"}
                </p>
                <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold leading-[1.18] text-navy-950">
                  {hasFilters
                    ? "Aucun article ne correspond à votre recherche."
                    : "Les premières publications seront prochainement disponibles."}
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600">
                  {hasFilters
                    ? "Essayez de modifier vos mots-clés ou de réinitialiser le filtre de catégorie."
                    : `Cette rubrique rassemblera les analyses et notes juridiques publiées par ${SITE_IDENTITY.leadLawyer}.`}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  {hasFilters ? (
                    <Link
                      href="/actualites"
                      className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
                    >
                      <span>Réinitialiser les filtres</span>
                    </Link>
                  ) : (
                    <Link
                      href="/consultation"
                      className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-gold-600"
                    >
                      <span>Demander une consultation</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
