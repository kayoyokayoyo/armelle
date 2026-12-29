"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  Lock,
  Menu,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { PRIMARY_NAV, SITE_IDENTITY } from "@/content/site";
import { cn } from "@/lib/utils";

function getNavDisplayLabel(label: string) {
  if (label === "Domaines d'intervention") return "Domaines";
  if (label === "Suivre ma demande") return "Suivi";
  return label;
}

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
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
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
            ? "border-slate-200/90 bg-white/98 shadow-[0_6px_24px_rgba(15,31,51,0.07)] backdrop-blur-md"
            : "border-slate-200/70 bg-white/92 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-[84rem] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            aria-label={`Accueil — ${SITE_IDENTITY.name}`}
            className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500"
          >
            <BrandMark variant="dark" />
          </Link>

          <nav
            aria-label="Navigation principale"
            className="hidden h-full items-center gap-0.5 xl:gap-1.5 lg:flex"
          >
            {PRIMARY_NAV.map((item) => {
              const active = isNavItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-full items-center px-2.5 xl:px-3 text-[0.8125rem] xl:text-[0.875rem] font-medium whitespace-nowrap transition-colors",
                    active
                      ? "text-gold-600"
                      : "text-slate-600 hover:text-navy-950"
                  )}
                >
                  <span>{getNavDisplayLabel(item.label)}</span>
                  {active && (
                    <motion.span
                      layoutId="header-active-indicator"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-x-2.5 bottom-0 h-[2.5px] rounded-t-full bg-gold-500"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
            {SITE_IDENTITY.clientPortalUrl && (
              <a
                href={SITE_IDENTITY.clientPortalUrl}
                className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-2 text-[0.8125rem] xl:text-sm font-medium text-slate-600 whitespace-nowrap transition-colors hover:bg-slate-100 hover:text-navy-950"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Espace client</span>
              </a>
            )}
            <Link
              href="/consultation"
              className="inline-flex items-center gap-1.5 rounded-sm bg-gold-500 px-3.5 xl:px-4 py-2 text-[0.8125rem] xl:text-sm font-semibold text-ivory-50 shadow-[0_2px_10px_rgba(43,108,176,0.2)] whitespace-nowrap transition-all hover:bg-gold-600"
            >
              <span>Consultation</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className={cn(
              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors lg:hidden",
              mobileOpen
                ? "border-navy-950 bg-navy-950 text-white"
                : "border-slate-200 bg-white text-navy-950 hover:bg-slate-50"
            )}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-[72px] z-40 bg-navy-950/35 backdrop-blur-[2px] lg:hidden"
            />
            <motion.nav
              id="mobile-navigation"
              aria-label="Navigation mobile"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 top-[72px] z-50 max-h-[calc(100dvh-72px)] overflow-y-auto border-b border-slate-200 bg-white shadow-[0_24px_48px_rgba(15,31,51,0.16)] lg:hidden"
            >
              <div className="mx-auto flex max-w-2xl flex-col px-5 py-5 sm:px-6">
                <div className="space-y-1">
                  {PRIMARY_NAV.map((item) => {
                    const active = isNavItemActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-4 py-3.5 text-[0.95rem] font-medium transition-colors",
                          active
                            ? "bg-blue-50 text-gold-600 font-semibold"
                            : "text-navy-950 hover:bg-slate-50"
                        )}
                      >
                        <span>{item.label}</span>
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active ? "text-gold-600" : "text-slate-400"
                          )}
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <Link
                    href="/consultation"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-gold-500 px-4 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-gold-600"
                  >
                    <span>Consultation</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  {SITE_IDENTITY.clientPortalUrl && (
                    <a
                      href={SITE_IDENTITY.clientPortalUrl}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-semibold text-navy-950 transition-colors hover:border-slate-300 hover:bg-slate-100"
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>Espace client</span>
                    </a>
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
