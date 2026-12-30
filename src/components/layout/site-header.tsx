"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronRight, Lock, Menu, X } from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { PRIMARY_NAV, SITE_IDENTITY } from "@/content/site";
import { cn } from "@/lib/utils";

const HEADER_LINKS = [
  { label: "Accueil", href: "/" },
  { label: "Domaines", href: "/expertises" },
  { label: "À propos", href: "/cabinet" },
  { label: "Suivi", href: "/suivi" },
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
          "fixed inset-x-0 top-0 z-50 border-b transition-all duration-300",
          scrolled || mobileOpen
            ? "border-[#E3E8F0] bg-white/95 shadow-[0_8px_28px_rgba(14,30,56,0.06)] backdrop-blur-md"
            : "border-[#E3E8F0]/80 bg-white"
        )}
      >
        <div className="mx-auto flex h-[76px] max-w-[1180px] items-center justify-between gap-6 px-5 md:px-8 lg:px-6">
          {/* Brand Logo */}
          <Link
            href="/"
            aria-label={`Accueil — ${SITE_IDENTITY.name}`}
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#204A87]"
          >
            <BrandMark variant="dark" />
          </Link>

          {/* Desktop Navigation — Centered & balanced */}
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
                    "relative inline-flex min-h-[42px] items-center px-3.5 text-[0.9rem] tracking-[0.005em] whitespace-nowrap transition-colors duration-200",
                    active
                      ? "font-semibold text-[#0E1E38]"
                      : "font-medium text-[#5B677B] hover:text-[#0E1E38]"
                  )}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="header-active-indicator"
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-x-3.5 bottom-1 h-[2px] rounded-full bg-[#C5A467]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Action */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            {SITE_IDENTITY.clientPortalUrl && (
              <Link
                href={SITE_IDENTITY.clientPortalUrl}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-[0.85rem] font-medium text-[#5B677B] transition-colors hover:text-[#0E1E38]"
                title="Espace client"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Espace client</span>
              </Link>
            )}
            <Link
              href="/consultation"
              className="btn-brand whitespace-nowrap"
            >
              <span>Consultation</span>
              <ArrowRight className="h-4 w-4 text-[#C5A467]" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E3E8F0] bg-white text-[#0E1E38] transition-colors hover:border-[#CDD6E3] hover:bg-[#F6F8FB] active:bg-[#E3E8F0]/50 lg:hidden"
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
              transition={{ duration: 0.18 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-[76px] z-40 bg-[#0E1E38]/30 backdrop-blur-[2px] lg:hidden"
            />
            <motion.nav
              id="mobile-navigation"
              aria-label="Navigation mobile"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 top-[76px] z-50 max-h-[calc(100dvh-76px)] overflow-y-auto border-b border-[#E3E8F0] bg-white shadow-[0_20px_44px_rgba(14,30,56,0.12)] lg:hidden"
            >
              <div className="mx-auto flex max-w-[600px] flex-col px-5 py-5 md:px-8">
                <div className="divide-y divide-[#E3E8F0]/70">
                  {PRIMARY_NAV.map((item) => {
                    const active = isNavItemActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-[50px] items-center justify-between px-1 text-[0.95rem] transition-colors",
                          active
                            ? "font-semibold text-[#0E1E38]"
                            : "font-medium text-[#5B677B] hover:text-[#0E1E38]"
                        )}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          {active && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#C5A467]" aria-hidden="true" />
                          )}
                          {item.label}
                        </span>
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active ? "text-[#C5A467]" : "text-[#8E9BAE]"
                          )}
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                  <Link
                    href="/suivi"
                    onClick={() => setMobileOpen(false)}
                    aria-current={isNavItemActive("/suivi") ? "page" : undefined}
                    className={cn(
                      "flex min-h-[50px] items-center justify-between px-1 text-[0.95rem] transition-colors",
                      isNavItemActive("/suivi")
                        ? "font-semibold text-[#0E1E38]"
                        : "font-medium text-[#5B677B] hover:text-[#0E1E38]"
                    )}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      {isNavItemActive("/suivi") && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C5A467]" aria-hidden="true" />
                      )}
                      Suivre ma demande
                    </span>
                    <ChevronRight
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isNavItemActive("/suivi") ? "text-[#C5A467]" : "text-[#8E9BAE]"
                      )}
                      aria-hidden="true"
                    />
                  </Link>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#E3E8F0] pt-5">
                  <Link
                    href="/consultation"
                    onClick={() => setMobileOpen(false)}
                    className="btn-brand w-full"
                  >
                    <span>Demander une consultation</span>
                    <ArrowRight className="h-4 w-4 text-[#C5A467]" aria-hidden="true" />
                  </Link>
                  {SITE_IDENTITY.clientPortalUrl && (
                    <Link
                      href={SITE_IDENTITY.clientPortalUrl}
                      onClick={() => setMobileOpen(false)}
                      className="btn-secondary w-full"
                    >
                      <Lock className="h-4 w-4 text-[#5B677B]" aria-hidden="true" />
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
