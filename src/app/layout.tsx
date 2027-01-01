import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { PublicChrome } from "@/components/layout/public-chrome";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { WhatsAppFloat } from "@/components/ui/whatsapp-float";
import { SITE_IDENTITY } from "@/content/site";
import { getSiteUrl } from "@/lib/utils";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#122126",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: "KMA Légal",
  title: {
    default: `${SITE_IDENTITY.name} — ${SITE_IDENTITY.barAssociation}`,
    template: `%s | ${SITE_IDENTITY.name}`,
  },
  description: SITE_IDENTITY.shortDescription,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "KMA Légal",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: SITE_IDENTITY.locale,
    siteName: SITE_IDENTITY.name,
    title: `${SITE_IDENTITY.name} — ${SITE_IDENTITY.barAssociation}`,
    description: SITE_IDENTITY.shortDescription,
    images: [
      {
        url: `/images/hero-architecture.jpg?v=${process.env.NEXT_PUBLIC_OG_IMAGE_VERSION || "1"}`,
        width: 1200,
        height: 630,
        alt: "KMA Légal — Conseil, assistance et défense",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakarta.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{if(localStorage.getItem("kma-theme")==="dark"){document.documentElement.classList.add("dark");}}catch(e){}})();',
          }}
        />
      </head>
      <body className="min-h-screen bg-background text-foreground flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-navy-950 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:border focus:border-action-500"
        >
          Aller au contenu principal
        </a>
        <PublicChrome>{children}</PublicChrome>
        <WhatsAppFloat />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
