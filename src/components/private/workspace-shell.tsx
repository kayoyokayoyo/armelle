"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  CheckSquare,
  ExternalLink,
  FileStack,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Settings,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import {
  NotificationsBell,
  type NotificationItem,
} from "@/components/private/notifications-bell";
import { Spinner } from "@/components/ui/loading";
import { cn } from "@/lib/utils";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AppRole } from "@/types/private";

const ICON_MAP = {
  dashboard: LayoutDashboard,
  clients: Users,
  cases: FolderKanban,
  documents: FileText,
  templates: FileStack,
  consultations: Scale,
  agenda: Calendar,
  tasks: CheckSquare,
  messages: MessageSquare,
  blog: Newspaper,
  settings: Settings,
  profile: UserCircle,
} as const;

export type NavIconKey = keyof typeof ICON_MAP;

export interface WorkspaceNavItem {
  label: string;
  href: string;
  icon: NavIconKey;
  badge?: number;
  group?: string;
}

const STORAGE_KEY = "kma-sidebar-collapsed";

export function WorkspaceShell({
  role,
  userName,
  userEmail,
  unreadNotifications = 0,
  notifications = [],
  navItems,
  bottomNavItems,
  children,
}: {
  role: AppRole;
  userName: string;
  userEmail: string;
  unreadNotifications?: number;
  notifications?: NotificationItem[];
  navItems: WorkspaceNavItem[];
  bottomNavItems?: WorkspaceNavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "1") setCollapsed(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || (role === "AVOCAT" ? "KA" : "CL");

  const homeHref = role === "AVOCAT" ? "/espace-avocat" : "/espace-client";
  const roleBadge = role === "AVOCAT" ? "Espace Avocat" : "Espace Client";
  const roleSubtitle = role === "AVOCAT" ? "Administrateur" : "Portail client";
  const messagesHref =
    role === "AVOCAT"
      ? "/espace-avocat/messagerie"
      : "/espace-client/messagerie";

  const groupedItems = React.useMemo(() => {
    const groups: Array<{ title: string | null; items: WorkspaceNavItem[] }> = [];
    for (const item of navItems) {
      const title = item.group ?? null;
      const last = groups[groups.length - 1];
      if (last && last.title === title) {
        last.items.push(item);
      } else {
        groups.push({ title, items: [item] });
      }
    }
    return groups;
  }, [navItems]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // ignore if supabase not configured
    } finally {
      router.push("/connexion");
      router.refresh();
    }
  }

  function renderSidebar(isCollapsed: boolean, isMobile = false) {
    return (
      <div className="flex h-full flex-col border-r border-white/10 bg-[#122126] text-white">
        {/* En-tête */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-white/10",
            isCollapsed ? "justify-center px-2" : "justify-between px-4"
          )}
        >
          <Link
            href={homeHref}
            title={isCollapsed ? `KMA Légal — ${roleBadge}` : undefined}
            className="flex items-center gap-2.5 min-w-0"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-gold-300"
            >
              <Scale className="h-4.5 w-4.5" strokeWidth={1.8} />
            </span>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="truncate font-display text-[0.84rem] font-bold tracking-[0.06em] uppercase text-white">
                  KMA Légal
                </p>
                <p className="truncate text-[0.62rem] font-medium uppercase tracking-[0.12em] text-gold-300">
                  {roleBadge}
                </p>
              </div>
            )}
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Fermer la navigation"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation sans grosse scrollbar */}
        <nav
          aria-label="Navigation principale de l'espace privé"
          className="scrollbar-hidden flex-1 overflow-y-auto px-2.5 py-3 space-y-4"
        >
          {groupedItems.map((group, groupIdx) => (
            <div key={group.title ?? `group-${groupIdx}`}>
              {group.title && !isCollapsed && (
                <p className="mb-1.5 px-2.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-slate-400/80">
                  {group.title}
                </p>
              )}
              {group.title && isCollapsed && groupIdx > 0 && (
                <div className="mx-3 mb-2 border-t border-white/10" aria-hidden="true" />
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = ICON_MAP[item.icon];
                  const isActive =
                    item.href === homeHref
                      ? pathname === homeHref
                      : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={isCollapsed ? item.label : undefined}
                      aria-label={isCollapsed ? item.label : undefined}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center rounded-xl transition-colors",
                        isCollapsed
                          ? "h-10 w-10 mx-auto justify-center"
                          : "justify-between gap-2.5 px-2.5 py-2 text-[0.84rem]",
                        isActive
                          ? "bg-white/12 text-white font-semibold"
                          : "text-slate-300/90 hover:bg-white/7 hover:text-white"
                      )}
                    >
                      {isActive && !isCollapsed && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-gold-400"
                        />
                      )}
                      <span
                        className={cn(
                          "flex items-center min-w-0",
                          isCollapsed ? "justify-center" : "gap-2.5 pl-1"
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-[18px] w-[18px] shrink-0 transition-colors",
                            isActive
                              ? "text-gold-300"
                              : "text-slate-400 group-hover:text-white"
                          )}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        {!isCollapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </span>

                      {typeof item.badge === "number" && item.badge > 0 && (
                        isCollapsed ? (
                          <span
                            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <span className="inline-flex min-w-[1.2rem] items-center justify-center rounded-full bg-gold-500 px-1.5 py-0.5 text-[0.62rem] font-bold text-white">
                            {item.badge > 99 ? "99+" : item.badge}
                          </span>
                        )
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Pied compact */}
        <div className="shrink-0 border-t border-white/10 p-2.5 space-y-2">
          <div
            className={cn(
              "flex items-center rounded-xl bg-white/5",
              isCollapsed ? "justify-center p-1.5" : "gap-2.5 px-2.5 py-2"
            )}
            title={isCollapsed ? `${userName} (${roleSubtitle})` : undefined}
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-500 text-[0.7rem] font-bold text-white">
              {initials}
              <span
                className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#122126] bg-emerald-400"
                aria-hidden="true"
              />
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {userName}
                </p>
                <p className="truncate text-[0.65rem] text-slate-400">
                  {roleSubtitle}
                </p>
              </div>
            )}
          </div>

          {isCollapsed ? (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              title="Se déconnecter"
              aria-label="Se déconnecter"
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 text-slate-300 transition-colors hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-60"
            >
              {signingOut ? (
                <Spinner size="xs" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-2 py-1.5 text-[0.7rem] font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Site</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-2 py-1.5 text-[0.7rem] font-semibold text-slate-200 transition-colors hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-60"
              >
                {signingOut ? (
                  <Spinner size="xs" />
                ) : (
                  <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{signingOut ? "Sortie…" : "Quitter"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f4f7fa] text-navy-950">
      {/* Sidebar bureau rétractable */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 transition-[width] duration-200 ease-out lg:block",
          collapsed ? "w-[72px]" : "w-[252px]"
        )}
      >
        {renderSidebar(collapsed)}
      </aside>

      {/* Tiroir mobile / tablette */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[85vw] shadow-2xl">
            {renderSidebar(false, true)}
          </aside>
        </div>
      )}

      {/* Zone principale */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            {/* Bouton tiroir mobile */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-950 transition-colors hover:bg-slate-50 lg:hidden"
              aria-label="Ouvrir la navigation"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            {/* Bouton réduire / ouvrir la sidebar bureau */}
            <button
              type="button"
              onClick={toggleCollapsed}
              title={collapsed ? "Ouvrir le menu latéral" : "Réduire en icônes"}
              aria-label={collapsed ? "Ouvrir le menu latéral" : "Réduire le menu latéral"}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-navy-950 lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <div className="min-w-0">
              <p className="truncate font-display text-xs font-bold tracking-[0.02em] text-foreground">
                KMA Légal
              </p>
              <p className="hidden truncate text-[0.7rem] text-muted-soft sm:block">
                Barreau du Lualaba · Kolwezi, RDC
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="hidden max-w-[210px] truncate rounded-full border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-muted md:inline">
              {userEmail}
            </span>
            <NotificationsBell
              initialNotifications={notifications}
              initialUnreadCount={unreadNotifications}
              fallbackHref={messagesHref}
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 pb-24 sm:px-6 sm:py-8 lg:px-8 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Barre de navigation basse mobile / tablette */}
      <nav
        aria-label="Navigation mobile"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-flow-col auto-cols-fr items-stretch px-1">
          {(bottomNavItems && bottomNavItems.length > 0
            ? bottomNavItems
            : navItems.slice(0, 4)
          ).map((item) => {
            const Icon = ICON_MAP[item.icon];
            const isActive =
              item.href === homeHref
                ? pathname === homeHref
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex min-w-0 flex-col items-center justify-center gap-1 px-1 text-[0.65rem] font-medium transition-colors",
                  isActive
                    ? "text-action-600 font-semibold"
                    : "text-muted-soft hover:text-foreground"
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-[2.5px] w-8 -translate-x-1/2 rounded-b-full bg-action-500"
                  />
                )}
                <span className="relative inline-flex items-center justify-center">
                  <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.1 : 1.75} aria-hidden="true" />
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-action-500 px-1 text-[0.58rem] font-bold text-white ring-2 ring-white">
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  )}
                </span>
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
