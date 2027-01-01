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
        "grid min-h-[520px] grid-cols-1 overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-surface shadow-[var(--shadow-sm)] md:grid-cols-[256px_1fr]",
        className
      )}
    >
      {/* Sidebar */}
      <aside className="flex flex-col bg-navy-950 text-white">
        <div className="border-b border-white/10 px-5 py-5">
          <p className="font-display text-base font-bold tracking-[0.06em] uppercase text-white">
            {brandTitle}
          </p>
          <p className="mt-1 text-[0.625rem] uppercase tracking-[0.18em] text-action-200">
            Espace privé
          </p>
        </div>
        <nav aria-label="Navigation applicative" className="flex-1 p-3.5 space-y-1">
          {navItems.map((item) => (
            <div
              key={item.id}
              className={cn(
                "flex items-center gap-2.5 rounded-[var(--radius-md)] px-3.5 py-2.5 text-xs font-medium",
                item.active
                  ? "bg-action-500/20 text-white font-semibold"
                  : "text-slate-300/85"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 px-4 py-4 flex items-center gap-3">
          <Avatar initials={userInitials} size="sm" tone="gold" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">Profil</p>
            <p className="truncate text-[0.6875rem] text-slate-300/75">{roleLabel}</p>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-col">
        <header className="flex h-[68px] items-center justify-between border-b border-border-subtle bg-white/85 px-6 backdrop-blur-xl">
          <h3 className="font-display text-lg font-bold text-foreground">{pageTitle}</h3>
          <IconButton label="Notifications" variant="ghost" size="sm">
            <Bell className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </header>
        <div className="flex-1 p-6">{children}</div>
      </div>
    </div>
  );
}
