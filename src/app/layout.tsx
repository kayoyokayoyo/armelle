import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { PublicChrome } from "@/components/layout/public-chrome";
import { SITE_IDENTITY } from "@/content/site";
import { getSiteUrl } from "@/lib/utils";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_IDENTITY.displayName} — Avocat | ${SITE_IDENTITY.barAssociation}`,
    template: `%s | ${SITE_IDENTITY.displayName} — Avocat`,
  },
  description: SITE_IDENTITY.shortDescription,
  openGraph: {
    type: "website",
    locale: SITE_IDENTITY.locale,
    siteName: SITE_IDENTITY.name,
    title: `${SITE_IDENTITY.displayName} — Avocat | ${SITE_IDENTITY.barAssociation}`,
    description: SITE_IDENTITY.shortDescription,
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
    <html lang="fr" className={inter.variable}>
      <body className="min-h-screen bg-white text-slate-900 flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-navy-950 focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-white"
        >
          Aller au contenu principal
        </a>
        <PublicChrome>{children}</PublicChrome>
      </body>
    </html>
  );
}
