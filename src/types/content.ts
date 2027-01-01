import type { StaticImageData } from "next/image";

export interface ConfirmableField {
  value: string | null;
  confirmed: boolean;
  /** Label affiché dans le code ou en notice de validation lorsque la donnée est absente */
  placeholderLabel: string;
}

export interface SiteNavigationItem {
  label: string;
  href: string;
}

export interface ValueItem {
  number: string;
  title: string;
  description: string;
}

export interface ApproachStep {
  number: string;
  title: string;
  summary: string;
  detail: string;
}

export interface ExpertiseItem {
  slug: string;
  title: string;
  shortTitle: string;
  code: string;
  confirmed: boolean;
  image: {
    src: string | StaticImageData;
    alt: string;
  };
  excerpt: string;
  introduction: string;
  description: string;
  issues: string[];
  subdomains: string[];
  situations: string[];
  assistance: string[];
  faqs: Array<{
    question: string;
    answer: string;
  }>;
  validationNote?: string;
}

export type ArticleBlock =
  | { type: "html"; html: string }
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "list"; items: string[] }
  | { type: "image"; src: string; alt: string; caption?: string };

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string; // ISO date string
  readingTimeMinutes: number;
  coverImage: {
    src: string;
    alt: string;
  };
  author: {
    name: string;
    role: string;
  };
  status: "published" | "draft";
  content: ArticleBlock[];
  tags?: string[];
}

export interface ArticleQueryParams {
  category?: string;
  query?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedArticles {
  items: Article[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: string[];
}
