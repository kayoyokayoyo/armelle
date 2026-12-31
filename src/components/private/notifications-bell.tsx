"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Calendar,
  CheckCheck,
  FileText,
  FolderKanban,
  MessageSquare,
  Scale,
} from "lucide-react";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/espace-avocat/ops-actions";
import { EmptyState, Spinner } from "@/components/ui/loading";
import { formatDateFr } from "@/components/private/ui";
import { cn } from "@/lib/utils";

export interface NotificationItem {
  id: string;
  kind: string;
  title: string;
  body_safe: string;
  link_path: string | null;
  entity_type: string | null;
  is_read: boolean;
  created_at: string;
}

function getNotificationIcon(entityType: string | null, kind: string) {
  const key = (entityType || kind || "").toLowerCase();
  if (key.includes("calendar") || key.includes("appointment") || key.includes("event") || key.includes("rdv")) {
    return Calendar;
  }
  if (key.includes("case") || key.includes("dossier")) {
    return FolderKanban;
  }
  if (key.includes("consultation")) {
    return Scale;
  }
  if (key.includes("document")) {
    return FileText;
  }
  if (key.includes("message") || key.includes("conversation")) {
    return MessageSquare;
  }
  return Bell;
}

export function NotificationsBell({
  initialNotifications,
  initialUnreadCount,
  fallbackHref,
}: {
  initialNotifications: NotificationItem[];
  initialUnreadCount: number;
  fallbackHref: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState<NotificationItem[]>(initialNotifications);
  const [unreadCount, setUnreadCount] = React.useState<number>(initialUnreadCount);
  const [markingAll, setMarkingAll] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setItems(initialNotifications);
    setUnreadCount(initialUnreadCount);
  }, [initialNotifications, initialUnreadCount]);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleSelect(item: NotificationItem) {
    if (!item.is_read) {
      setBusyId(item.id);
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      await markNotificationReadAction(item.id);
      setBusyId(null);
    }
    setOpen(false);
    router.push(item.link_path || fallbackHref);
    router.refresh();
  }

  async function handleMarkAllRead() {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
    await markAllNotificationsReadAction();
    setMarkingAll(false);
    router.refresh();
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} non lues)`
            : "Notifications"
        }
        className={cn(
          "relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-white text-muted transition-colors hover:border-border-strong hover:bg-surface hover:text-foreground",
          open && "border-action-200 bg-action-100 text-action-600"
        )}
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[1.125rem] items-center justify-center rounded-full bg-action-500 px-1 text-[0.62rem] font-bold text-white ring-2 ring-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications récentes"
          className="fixed inset-x-3 top-[4.25rem] z-50 overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-[0_14px_38px_rgba(18,33,38,0.12)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[360px]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle bg-surface/60 px-4 py-3">
            <div>
              <p className="text-xs font-bold text-foreground">Notifications</p>
              <p className="text-[0.68rem] text-muted-soft">
                {unreadCount > 0
                  ? `${unreadCount} non lue${unreadCount > 1 ? "s" : ""}`
                  : "Tout est à jour"}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markingAll}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[0.7rem] font-semibold text-action-600 transition-colors hover:bg-action-100 disabled:opacity-60"
              >
                {markingAll ? (
                  <Spinner size="xs" label="Mise à jour..." />
                ) : (
                  <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Tout lire</span>
              </button>
            )}
          </div>

          <div className="scrollbar-hidden max-h-[60vh] overflow-y-auto divide-y divide-border-subtle">
            {items.length === 0 ? (
              <div className="px-4 py-6">
                <EmptyState
                  icon={<Bell className="h-5 w-5" aria-hidden="true" />}
                  title="Aucune notification"
                  description="Les mises à jour de vos dossiers, consultations et rendez-vous apparaîtront ici."
                  className="border-0 bg-transparent p-2"
                />
              </div>
            ) : (
              items.map((item) => {
                const Icon = getNotificationIcon(item.entity_type, item.kind);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    disabled={busyId === item.id}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface",
                      !item.is_read && "bg-action-100/45"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border",
                        item.is_read
                          ? "border-border-subtle bg-surface text-muted-soft"
                          : "border-action-200 bg-action-100 text-action-600"
                      )}
                    >
                      {busyId === item.id ? (
                        <Spinner size="xs" label="Ouverture..." />
                      ) : (
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            "text-xs leading-snug",
                            item.is_read
                              ? "font-medium text-foreground"
                              : "font-bold text-foreground"
                          )}
                        >
                          {item.title}
                        </p>
                        {!item.is_read && (
                          <span
                            className="mt-1 h-2 w-2 shrink-0 rounded-full bg-action-500"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[0.72rem] leading-relaxed text-muted">
                        {item.body_safe}
                      </p>
                      <p className="mt-1 text-[0.65rem] text-muted-soft">
                        {formatDateFr(item.created_at, true)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
