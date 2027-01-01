import type { Metadata } from "next";
import { SITE_IDENTITY } from "@/content/site";
import { getSiteUrl } from "@/lib/utils";

interface BuildMetadataOptions {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  ogImage?: string;
}

const DEFAULT_OG_IMAGE = `/images/hero-architecture.jpg?v=${process.env.NEXT_PUBLIC_OG_IMAGE_VERSION || "1"}`;

export function buildPageMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  ogImage = DEFAULT_OG_IMAGE,
}: BuildMetadataOptions): Metadata {
  const siteUrl = getSiteUrl();
  const canonical = `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const fullTitle =
    path === "/"
      ? `${SITE_IDENTITY.displayName} — Avocat | ${SITE_IDENTITY.barAssociation}`
      : `${title} | ${SITE_IDENTITY.displayName} — Avocat`;

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: SITE_IDENTITY.displayName,
      locale: SITE_IDENTITY.locale,
      type,
      ...(publishedTime ? { publishedTime } : {}),
      images: [
        {
          url: ogImage.startsWith("http") ? ogImage : `${siteUrl}${ogImage}`,
          width: 1200,
          height: 675,
          alt: `${SITE_IDENTITY.displayName} — ${title}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage.startsWith("http") ? ogImage : `${siteUrl}${ogImage}`],
    },
  };
}
