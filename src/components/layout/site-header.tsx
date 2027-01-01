"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Lock, Menu, X } from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { PRIMARY_NAV, SITE_IDENTITY } from "@/content/site";
import { cn } from "@/lib/utils";

const HEADER_LINKS = [
  { label: "Accueil", href: "/" },
  { label: "Domaines", href: "/expertises" },
  { label: "À propos", href: "/cabinet" },
  { label: "Actualités", href: "/actualites" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileOpen]);

  const isNavItemActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-all duration-200",
          scrolled || mobileOpen
            ? "border-border-subtle bg-white/95 shadow-[0_4px_20px_rgba(18,33,38,0.06)] backdrop-blur-md"
            : "border-border-subtle/80 bg-white"
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-[1140px] items-center justify-between gap-6 px-5 md:px-8 lg:px-6">
          {/* Logo */}
          <Link
            href="/"
            aria-label={`Accueil — ${SITE_IDENTITY.name}`}
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-500"
          >
            <BrandMark variant="dark" />
          </Link>

          {/* Navigation principale centrée */}
          <nav
            aria-label="Navigation principale"
            className="hidden flex-1 items-center justify-center gap-1 lg:flex"
          >
            {HEADER_LINKS.map((item) => {
              const active = isNavItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex min-h-[40px] items-center px-3.5 text-[0.875rem] whitespace-nowrap transition-colors duration-150",
                    active
                      ? "font-semibold text-action-500"
                      : "font-medium text-muted hover:text-foreground"
                  )}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="header-active-indicator"
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-x-3.5 bottom-0.5 h-[2px] rounded-full bg-action-500"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions droites */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            {SITE_IDENTITY.clientPortalUrl && (
              <Link
                href={SITE_IDENTITY.clientPortalUrl}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2.5 text-[0.85rem] font-medium text-muted transition-colors hover:text-foreground whitespace-nowrap"
                title="Espace client"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Espace client</span>
              </Link>
            )}
            <Link href="/consultation" className="btn-primary whitespace-nowrap">
              Consultation
            </Link>
          </div>

          {/* Bouton mobile */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-white text-foreground transition-colors hover:bg-surface lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5 stroke-[1.8]" />
            ) : (
              <Menu className="h-5 w-5 stroke-[1.8]" />
            )}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Fermer le menu de navigation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-[72px] z-40 bg-navy-950/30 backdrop-blur-[2px] lg:hidden"
            />
            <motion.nav
              id="mobile-navigation"
              aria-label="Navigation mobile"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 top-[72px] z-50 max-h-[calc(100dvh-72px)] overflow-y-auto border-b border-border-subtle bg-white shadow-[0_20px_44px_rgba(18,33,38,0.12)] lg:hidden"
            >
              <div className="mx-auto flex max-w-[1140px] flex-col px-5 py-5 md:px-8 lg:px-6">
                <div className="divide-y divide-border-subtle/70 md:grid md:grid-cols-2 md:gap-x-6 md:divide-y-0">
                  {[
                    ...PRIMARY_NAV,
                    { label: "Actualités", href: "/actualites" },
                    { label: "Suivre ma demande", href: "/suivi" },
                  ].map((item) => {
                    const active = isNavItemActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-[48px] items-center justify-between rounded-lg px-2.5 text-[0.95rem] transition-colors md:border-b md:border-border-subtle/70 md:rounded-none md:px-3",
                          active
                            ? "bg-action-100 font-semibold text-action-500 md:rounded-lg md:border-transparent"
                            : "font-medium text-muted hover:bg-surface hover:text-foreground md:hover:rounded-lg md:hover:border-transparent"
                        )}
                      >
                        <span>{item.label}</span>
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active ? "text-action-500" : "text-stone-400"
                          )}
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-border-subtle pt-5 sm:grid-cols-2 sm:gap-3">
                  <Link
                    href="/consultation"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    Demander une consultation
                  </Link>
                  {SITE_IDENTITY.clientPortalUrl && (
                    <Link
                      href={SITE_IDENTITY.clientPortalUrl}
                      onClick={() => setMobileOpen(false)}
                      className="btn-secondary w-full"
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>Espace client</span>
                    </Link>
                  )}
                </div>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
