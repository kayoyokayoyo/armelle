"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewsFiltersProps {
  categories: string[];
  activeCategory: string;
  initialQuery: string;
}

export function NewsFilters({
  categories,
  activeCategory,
  initialQuery,
}: NewsFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();

  function pushFilters(nextCategory: string, nextQuery: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextCategory && nextCategory !== "toutes") {
      params.set("categorie", nextCategory);
    } else {
      params.delete("categorie");
    }
    const trimmed = nextQuery.trim();
    if (trimmed) {
      params.set("q", trimmed);
    } else {
      params.delete("q");
    }
    params.delete("page");

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/actualites?${qs}` : "/actualites");
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushFilters(activeCategory, query);
  }

  return (
    <div className="flex flex-col gap-6 border-b border-navy-950/12 pb-8 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filtrer par catégorie">
        <button
          type="button"
          onClick={() => pushFilters("toutes", query)}
          className={cn(
            "border px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors",
            activeCategory === "toutes"
              ? "border-navy-950 bg-navy-950 text-ivory-50"
              : "border-navy-950/15 bg-transparent text-stone-700 hover:border-navy-950/40"
          )}
        >
          Toutes
        </button>
        {categories.map((cat) => {
          const selected = activeCategory.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              type="button"
              onClick={() => pushFilters(cat, query)}
              className={cn(
                "border px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors",
                selected
                  ? "border-navy-950 bg-navy-950 text-ivory-50"
                  : "border-navy-950/15 bg-transparent text-stone-700 hover:border-navy-950/40"
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="relative w-full lg:w-80" role="search">
        <label htmlFor="news-search" className="sr-only">
          Rechercher un article
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
          aria-hidden="true"
        />
        <input
          id="news-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher une publication…"
          disabled={isPending}
          className="w-full border border-navy-950/18 bg-white py-2.5 pl-10 pr-10 text-sm text-navy-950 placeholder:text-stone-400 focus:border-navy-950 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              pushFilters(activeCategory, "");
            }}
            aria-label="Effacer la recherche"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-navy-950"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>
    </div>
  );
}
