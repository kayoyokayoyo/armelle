"use client";

import * as React from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AppRole } from "@/types/private";

export interface PresenceStateValue {
  onlineUserIds: Set<string>;
  onlineClientIds: Set<string>;
  lastSeenByUserId: Record<string, string>;
  lastSeenByClientId: Record<string, string>;
  isUserOnline: (userId?: string | null) => boolean;
  isClientOnline: (clientId?: string | null) => boolean;
  getLastSeen: (
    clientId?: string | null,
    userId?: string | null,
    dbLastSeen?: string | null
  ) => string | null;
}

const PresenceContext = React.createContext<PresenceStateValue>({
  onlineUserIds: new Set(),
  onlineClientIds: new Set(),
  lastSeenByUserId: {},
  lastSeenByClientId: {},
  isUserOnline: () => false,
  isClientOnline: () => false,
  getLastSeen: (_c, _u, db) => db ?? null,
});

export function usePresence() {
  return React.useContext(PresenceContext);
}

/**
 * Formate une date de dernière connexion de manière claire et humaine (en français).
 */
export function formatLastSeenFr(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);

  if (diffMin < 1) return "Vu à l'instant";
  if (diffMin < 60) return `Vu il y a ${diffMin} min`;

  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const timeStr = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  if (sameDay) return `Vu aujourd'hui à ${timeStr}`;

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) return `Vu hier à ${timeStr}`;

  const dayStr = new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
  }).format(date);

  return `Vu le ${dayStr} à ${timeStr}`;
}

export function PresenceProvider({
  userId,
  clientId,
  role,
  children,
}: {
  userId?: string;
  clientId?: string | null;
  role: AppRole;
  children: React.ReactNode;
}) {
  const [onlineUserIds, setOnlineUserIds] = React.useState<Set<string>>(
    () => new Set()
  );
  const [onlineClientIds, setOnlineClientIds] = React.useState<Set<string>>(
    () => new Set()
  );
  const [lastSeenByUserId, setLastSeenByUserId] = React.useState<
    Record<string, string>
  >({});
  const [lastSeenByClientId, setLastSeenByClientId] = React.useState<
    Record<string, string>
  >({});

  React.useEffect(() => {
    if (!userId) return;

    // 1. Heartbeat réel vers Postgres (mise à jour last_seen_at)
    const sendHeartbeat = () => {
      if (document.visibilityState === "hidden") return;
      fetch("/api/presence/heartbeat", {
        method: "POST",
        keepalive: true,
      }).catch(() => undefined);
    };

    sendHeartbeat();
    const interval = window.setInterval(sendHeartbeat, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") sendHeartbeat();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // 2. Présence temps réel via Supabase Realtime
    let channel: ReturnType<
      ReturnType<typeof createSupabaseBrowserClient>["channel"]
    > | null = null;
    let supabase: ReturnType<typeof createSupabaseBrowserClient> | null = null;

    try {
      supabase = createSupabaseBrowserClient();
      channel = supabase.channel("kma-presence", {
        config: { presence: { key: userId } },
      });

      const syncPresence = () => {
        if (!channel) return;
        const state = channel.presenceState<{
          userId?: string;
          clientId?: string | null;
          role?: AppRole;
        }>();
        const nextUsers = new Set<string>();
        const nextClients = new Set<string>();
        for (const entries of Object.values(state)) {
          for (const meta of entries) {
            if (meta.userId) nextUsers.add(meta.userId);
            if (meta.clientId) nextClients.add(meta.clientId);
          }
        }
        setOnlineUserIds(nextUsers);
        setOnlineClientIds(nextClients);
      };

      channel
        .on("presence", { event: "sync" }, syncPresence)
        .on("presence", { event: "join" }, syncPresence)
        .on("presence", { event: "leave" }, ({ leftPresences }) => {
          const leftAt = new Date().toISOString();
          setLastSeenByUserId((prev) => {
            const next = { ...prev };
            for (const p of leftPresences as Array<{ userId?: string }>) {
              if (p.userId) next[p.userId] = leftAt;
            }
            return next;
          });
          setLastSeenByClientId((prev) => {
            const next = { ...prev };
            for (const p of leftPresences as Array<{ clientId?: string | null }>) {
              if (p.clientId) next[p.clientId] = leftAt;
            }
            return next;
          });
          syncPresence();
        })
        .subscribe(async (status) => {
          if (status === "SUBSCRIBED" && channel) {
            await channel.track({
              userId,
              clientId: clientId ?? null,
              role,
              onlineAt: new Date().toISOString(),
            });
          }
        });
    } catch {
      // Realtime indisponible : le heartbeat last_seen_at reste actif
    }

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [userId, clientId, role]);

  const value = React.useMemo<PresenceStateValue>(
    () => ({
      onlineUserIds,
      onlineClientIds,
      lastSeenByUserId,
      lastSeenByClientId,
      isUserOnline: (id) => Boolean(id && onlineUserIds.has(id)),
      isClientOnline: (id) => Boolean(id && onlineClientIds.has(id)),
      getLastSeen: (cId, uId, dbLastSeen) => {
        const liveC = cId ? lastSeenByClientId[cId] : undefined;
        const liveU = uId ? lastSeenByUserId[uId] : undefined;
        const candidates = [liveC, liveU, dbLastSeen ?? undefined].filter(
          Boolean
        ) as string[];
        if (candidates.length === 0) return null;
        return candidates.sort(
          (a, b) => new Date(b).getTime() - new Date(a).getTime()
        )[0];
      },
    }),
    [onlineUserIds, onlineClientIds, lastSeenByUserId, lastSeenByClientId]
  );

  return (
    <PresenceContext.Provider value={value}>
      {children}
    </PresenceContext.Provider>
  );
}
