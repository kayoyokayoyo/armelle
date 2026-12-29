import * as React from "react";
import { Bell } from "lucide-react";
import { Avatar, IconButton } from "../components/primitives";
import { cn } from "@/lib/utils";

export interface AppNavItem {
  id: string;
  label: string;
  active?: boolean;
  icon?: React.ReactNode;
}

/**
 * Coquille structurelle du futur espace privé (Avocat / Client uniquement).
 * Aucun module métier supplémentaire ni rôle non prévu n'est introduit.
 */
export function ApplicationLayoutShell({
  brandTitle = "KMA Juridique",
  roleLabel = "Avocat — Administrateur",
  userInitials = "KA",
  pageTitle,
  navItems,
  children,
  className,
}: {
  brandTitle?: string;
  roleLabel?: string;
  userInitials?: string;
  pageTitle: string;
  navItems: AppNavItem[];
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid min-h-[520px] grid-cols-1 overflow-hidden rounded-[4px] border border-navy-950/15 bg-ivory-100 md:grid-cols-[240px_1fr]",
        className
      )}
    >
      {/* Sidebar */}
      <aside className="flex flex-col bg-navy-950 text-ivory-100">
        <div className="border-b border-ivory-50/12 px-5 py-5">
          <p className="font-serif text-lg tracking-[0.1em] uppercase text-ivory-50">
            {brandTitle}
          </p>
          <p className="mt-1 text-[0.625rem] uppercase tracking-[0.2em] text-gold-300">
            Espace privé
          </p>
        </div>
        <nav aria-label="Navigation applicative" className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <div
              key={item.id}
              className={cn(
                "flex items-center gap-3 rounded-[2px] px-3 py-2.5 text-xs tracking-[0.04em]",
                item.active
                  ? "bg-ivory-50/12 text-ivory-50 font-medium border-l-2 border-gold-300"
                  : "text-ivory-200/75"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
        <div className="border-t border-ivory-50/12 px-4 py-4 flex items-center gap-3">
          <Avatar initials={userInitials} size="sm" tone="gold" />
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-ivory-50">Profil</p>
            <p className="truncate text-[0.6875rem] text-ivory-200/65">{roleLabel}</p>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-col">
        <header className="flex h-16 items-center justify-between border-b border-navy-950/12 bg-white px-6">
          <h3 className="font-display text-2xl text-navy-950">{pageTitle}</h3>
          <IconButton label="Notifications" variant="ghost" size="sm">
            <Bell className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </header>
        <div className="flex-1 p-6">{children}</div>
      </div>
    </div>
  );
}
