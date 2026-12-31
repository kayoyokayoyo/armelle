import type { MetadataRoute } from "next";
import { SITE_IDENTITY } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "KMA Légal",
    short_name: "KMA Légal",
    description: SITE_IDENTITY.shortDescription,
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait-primary",
    background_color: "#122126",
    theme_color: "#122126",
    lang: "fr",
    dir: "ltr",
    prefer_related_applications: false,
    categories: ["business", "productivity"],
    shortcuts: [
      {
        name: "Consultation",
        short_name: "Consultation",
        description: "Soumettre une demande de consultation juridique",
        url: "/consultation",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
      {
        name: "Suivre ma demande",
        short_name: "Suivi",
        description: "Vérifier l'avancement d'une demande avec sa référence",
        url: "/suivi",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
      {
        name: "Espace client",
        short_name: "Espace client",
        description: "Accéder à votre espace client sécurisé",
        url: "/connexion",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
    ],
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
