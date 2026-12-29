"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

const PRIVATE_PREFIXES = [
  "/espace-avocat",
  "/espace-client",
  "/connexion",
  "/activation",
  "/mot-de-passe-oublie",
  "/reinitialiser-mot-de-passe",
];

/**
 * Préserve intégralement le SiteHeader et SiteFooter sur toutes les pages publiques,
 * et les masque proprement uniquement sur les espaces privés et d'authentification.
 */
export function PublicChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPrivate = PRIVATE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isPrivate) {
    return <div className="min-h-screen flex flex-col bg-ivory-100">{children}</div>;
  }

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
