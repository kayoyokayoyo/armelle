"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  CheckSquare,
  ExternalLink,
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
import { GlobalSearch } from "@/components/private/global-search";
import { NavigationProgress } from "@/components/private/navigation-progress";
import { PresenceProvider } from "@/components/private/presence-context";
import {
  NotificationsBell,
  type NotificationItem,
} from "@/components/private/notifications-bell";
import { ThemeToggle } from "@/components/private/theme-toggle";
import { Spinner } from "@/components/ui/loading";
import { cn } from "@/lib/utils";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AppRole } from "@/types/private";

const ICON_MAP = {
  dashboard: LayoutDashboard,
  clients: Users,
  cases: FolderKanban,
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
  userId,
  clientId,
  userName,
  userEmail,
  unreadNotifications = 0,
  notifications = [],
  navItems,
  bottomNavItems,
  children,
}: {
  role: AppRole;
  userId?: string;
  clientId?: string | null;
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
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "1") setCollapsed(true);
    } catch {
      return;
    }
  }, []);

  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        return next;
      }
      return next;
    });
  };

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || (role === "AVOCAT" ? "KA" : "CL");

  const homeHref = role === "AVOCAT" ? "/espace-avocat" : "/espace-client";
  const profileHref =
    role === "AVOCAT" ? "/espace-avocat/parametres" : "/espace-client/profil";
  const messagesHref =
    role === "AVOCAT"
      ? "/espace-avocat/messagerie"
      : "/espace-client/messagerie";
  const roleBadge = role === "AVOCAT" ? "Espace Avocat" : "Espace Client";
  const roleSubtitle = role === "AVOCAT" ? "Administrateur" : "Portail client";
  const isProfileActive =
    pathname === profileHref || pathname.startsWith(`${profileHref}/`);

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
      return;
    } finally {
      router.push("/connexion");
      router.refresh();
    }
  }

  function renderSidebarContent(isCollapsed: boolean, onNavigate?: () => void) {
    return (
      <div className="flex h-full flex-col border-r border-white/10 bg-navy-950 text-white">
        <div
          className={cn(
            "flex h-[68px] shrink-0 items-center border-b border-white/10",
            isCollapsed ? "justify-center px-2" : "justify-between px-5"
          )}
        >
          <Link
            href={homeHref}
            onClick={onNavigate}
            title={isCollapsed ? `KMA Légal — ${roleBadge}` : undefined}
            className="flex min-w-0 items-center gap-2.5"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-gold-300"
            >
              <Scale className="h-4.5 w-4.5" strokeWidth={1.8} />
            </span>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="truncate font-display text-[0.86rem] font-bold uppercase tracking-[0.06em] text-white">
                  KMA Légal
                </p>
                <p className="truncate text-[0.62rem] font-medium uppercase tracking-[0.12em] text-gold-300">
                  {roleBadge}
                </p>
              </div>
            )}
          </Link>
          {onNavigate && (
            <button
              type="button"
              onClick={onNavigate}
              aria-label="Fermer le menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <nav
          aria-label="Navigation principale"
          className="scrollbar-hidden flex-1 space-y-5 overflow-y-auto px-3 py-4"
        >
          {groupedItems.map((group, groupIdx) => (
            <div key={group.title ?? `group-${groupIdx}`}>
              {group.title && !isCollapsed && (
                <p className="mb-1.5 px-2.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-slate-400/75">
                  {group.title}
                </p>
              )}
              {group.title && isCollapsed && groupIdx > 0 && (
                <div
                  className="mx-2 mb-2.5 border-t border-white/10"
                  aria-hidden="true"
                />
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
                      onClick={onNavigate}
                      title={isCollapsed ? item.label : undefined}
                      aria-label={isCollapsed ? item.label : undefined}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center rounded-[var(--radius-md)] transition-colors",
                        isCollapsed
                          ? "mx-auto h-10 w-10 justify-center"
                          : "justify-between gap-2.5 px-3.5 py-2.5 text-xs font-medium",
                        isActive
                          ? "bg-action-500/25 font-semibold text-white"
                          : "text-slate-300/90 hover:bg-white/8 hover:text-white"
                      )}
                    >
                      <span
                        className={cn(
                          "flex min-w-0 items-center",
                          isCollapsed ? "justify-center" : "gap-2.5"
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            isActive
                              ? "text-action-200"
                              : "text-slate-400 group-hover:text-white"
                          )}
                          strokeWidth={1.85}
                          aria-hidden="true"
                        />
                        {!isCollapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </span>

                      {typeof item.badge === "number" &&
                        item.badge > 0 &&
                        (isCollapsed ? (
                          <span
                            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-action-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-action-500 px-1.5 py-0.5 text-[0.62rem] font-bold text-white">
                            {item.badge > 99 ? "99+" : item.badge}
                          </span>
                        ))}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 space-y-2 border-t border-white/10 p-3">
          {isCollapsed ? (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              title="Se déconnecter"
              aria-label="Se déconnecter"
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-slate-300 transition-colors hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-60"
            >
              {signingOut ? (
                <Spinner size="xs" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-[0.72rem] font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Site public</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-[0.72rem] font-semibold text-slate-200 transition-colors hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-60 cursor-pointer"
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

  const showMobileDrawer = false;

  return (
    <PresenceProvider userId={userId} clientId={clientId} role={role}>
    <div className="flex min-h-screen bg-surface text-foreground">
      <React.Suspense fallback={null}>
        <NavigationProgress />
      </React.Suspense>
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 transition-[width] duration-200 ease-out lg:block",
          collapsed ? "w-[74px]" : "w-64"
        )}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      {showMobileDrawer && mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation"
        >
          <button
            type="button"
            aria-label="Fermer le menu"
            className="fixed inset-0 bg-navy-950/55 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[85vw] shadow-2xl">
            {renderSidebarContent(false, () => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="safe-top sticky top-0 z-30 flex h-[60px] items-center justify-between gap-2 border-b border-border-subtle bg-white/95 px-4 backdrop-blur-xl dark:border-[#223644] dark:bg-[#111E25]/95 sm:h-[68px] sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            {showMobileDrawer && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Ouvrir le menu"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-white text-muted transition-colors hover:border-border-strong hover:bg-surface hover:text-foreground lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={toggleCollapsed}
              title={collapsed ? "Ouvrir le menu latéral" : "Réduire le menu latéral"}
              aria-label={collapsed ? "Ouvrir le menu latéral" : "Réduire le menu latéral"}
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-white text-muted transition-colors hover:border-border-strong hover:bg-surface hover:text-foreground dark:border-[#243947] dark:bg-[#16262F] dark:text-[#C4D3E0] lg:inline-flex cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <div className="hidden min-w-0 flex-1 md:block">
              <GlobalSearch role={role} />
            </div>

            <Link
              href={homeHref}
              className="flex min-w-0 items-center gap-2 lg:hidden"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-950 text-action-200 dark:bg-action-500/20 dark:text-[#93C5FD]"
              >
                <Scale className="h-4 w-4" strokeWidth={1.9} />
              </span>
              <span className="truncate font-display text-sm font-bold tracking-tight text-foreground dark:text-[#EAF0F6]">
                KMA Légal
              </span>
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <ThemeToggle />
            <NotificationsBell
              userId={userId}
              initialNotifications={notifications}
              initialUnreadCount={unreadNotifications}
              fallbackHref={messagesHref}
            />
            <Link
              href={profileHref}
              title={`Profil — ${userName}`}
              aria-label={`Profil — ${userName}`}
              aria-current={isProfileActive ? "page" : undefined}
              className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-90 sm:gap-2.5 sm:border sm:border-border-subtle sm:bg-white sm:py-1 sm:pl-1 sm:pr-3.5 sm:dark:border-[#243947] sm:dark:bg-[#16262F]",
                isProfileActive && "ring-2 ring-action-500/40"
              )}
            >
              {role === "AVOCAT" ? (
                <Image
                  src="/images/kma-portrait.jpg"
                  alt={userName}
                  width={32}
                  height={32}
                  className="h-8 w-8 shrink-0 rounded-full object-cover object-top ring-1 ring-border-subtle"
                />
              ) : (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-action-500 text-[11px] font-bold tracking-wide text-white">
                  {initials}
                </span>
              )}
              <span className="hidden min-w-0 text-left sm:block">
                <span className="block max-w-[140px] truncate text-xs font-semibold leading-tight text-foreground dark:text-[#EAF0F6]">
                  {userName}
                </span>
                <span className="block text-[0.65rem] leading-tight text-muted-soft dark:text-[#8EA3B7]">
                  {roleSubtitle}
                </span>
              </span>
            </Link>
            <span className="sr-only">{userEmail}</span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 overflow-x-clip px-4 py-6 pb-24 sm:px-6 sm:py-8 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>

      <nav
        aria-label="Navigation mobile"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-[#E4EAF1] bg-white/98 shadow-[0_-4px_20px_rgba(18,33,38,0.06)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid h-[64px] max-w-xl grid-flow-col auto-cols-fr items-stretch px-1">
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
                  "relative flex min-w-0 flex-col items-center justify-center gap-1 px-1 text-[0.64rem] font-medium transition-colors",
                  isActive
                    ? "font-semibold text-action-600"
                    : "text-muted-soft hover:text-foreground"
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-0 h-[2.5px] w-8 -translate-x-1/2 rounded-b-full bg-action-500"
                  />
                )}
                <span className="relative inline-flex items-center justify-center">
                  <Icon
                    className="h-[19px] w-[19px]"
                    strokeWidth={isActive ? 2.1 : 1.75}
                    aria-hidden="true"
                  />
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="absolute -right-1.5 -top-1 flex h-3.5 min-w-[0.9rem] items-center justify-center rounded-full bg-action-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white dark:ring-[#15232B]">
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
    </PresenceProvider>
  );
}
