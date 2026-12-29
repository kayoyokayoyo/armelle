import type { MetadataRoute } from "next";
import { getAllExpertises } from "@/content/expertises";
import { getSiteUrl } from "@/lib/utils";
import { getPublishedArticles } from "@/services/articles";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes = [
    { path: "/", priority: 1.0, changeFrequency: "monthly" as const },
    { path: "/cabinet", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/expertises", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/actualites", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/consultation", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/mentions-legales", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/politique-de-confidentialite", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/conditions-utilisation", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/accessibilite", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  const expertiseEntries: MetadataRoute.Sitemap = getAllExpertises().map((item) => ({
    url: `${baseUrl}/expertises/${item.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const articles = await getPublishedArticles({ pageSize: 100 });
  const articleEntries: MetadataRoute.Sitemap = articles.items.map((article) => ({
    url: `${baseUrl}/actualites/${article.slug}`,
    lastModified: new Date(article.publishedAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...expertiseEntries,
    ...articleEntries,
  ];
}
