import type { MetadataRoute } from "next";
import { SITE_IDENTITY } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_IDENTITY.name} — ${SITE_IDENTITY.barAssociation}`,
    short_name: SITE_IDENTITY.name,
    description: SITE_IDENTITY.shortDescription,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFFFF",
    theme_color: "#122126",
    lang: "fr",
    categories: ["business", "legal"],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
