import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatFrenchDate } from "@/lib/utils";
import type { Article } from "@/types/content";

interface ArticleCardProps {
  article: Article;
  featured?: boolean;
}

export function ArticleCard({ article, featured = false }: ArticleCardProps) {
  return (
    <article
      className={
        featured
          ? "group grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_18px_rgba(15,31,51,0.05)] transition-all duration-300 hover:border-gold-400/70 hover:shadow-[0_16px_36px_rgba(15,31,51,0.09)] lg:grid-cols-12 lg:items-center"
          : "group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_12px_rgba(15,31,51,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-400/70 hover:shadow-[0_14px_32px_rgba(15,31,51,0.09)]"
      }
    >
      <Link
        href={`/actualites/${article.slug}`}
        className={
          featured
            ? "relative block aspect-[16/10] overflow-hidden bg-slate-100 lg:col-span-7"
            : "relative block aspect-[16/10] overflow-hidden bg-slate-100"
        }
      >
        <Image
          src={article.coverImage.src}
          alt={article.coverImage.alt}
          fill
          unoptimized
          sizes={
            featured
              ? "(max-width: 1024px) 100vw, 58vw"
              : "(max-width: 768px) 100vw, 33vw"
          }
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </Link>

      <div className={featured ? "p-7 lg:col-span-5 lg:p-9" : "flex flex-1 flex-col p-6"}>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-md bg-blue-50 px-2.5 py-1 font-semibold text-gold-600">
            {article.category}
          </span>
          <time dateTime={article.publishedAt} className="font-medium text-slate-500">
            {formatFrenchDate(article.publishedAt)}
          </time>
        </div>

        <h3
          className={
            featured
              ? "mt-4 font-display text-2xl sm:text-3xl font-bold leading-[1.2] text-navy-950"
              : "mt-4 font-display text-xl font-bold leading-[1.28] text-navy-950"
          }
        >
          <Link
            href={`/actualites/${article.slug}`}
            className="transition-colors group-hover:text-gold-600"
          >
            {article.title}
          </Link>
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {article.excerpt}
        </p>

        <div className={featured ? "mt-6" : "mt-auto pt-5"}>
          <Link
            href={`/actualites/${article.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-600 transition-colors hover:text-navy-950"
          >
            <span>Lire l&apos;article</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
