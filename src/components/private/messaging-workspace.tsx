"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  Send,
} from "lucide-react";
import {
  attachConversationToCaseAction,
  createConversationAction,
  sendMessageAction,
} from "@/app/espace-avocat/ops-actions";
import {
  AppModal,
  EmptyState,
  FeedbackBanner,
  LoadingButton,
  formatDateFr,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/private/ui";
import { FloatingToast } from "@/design-system/components/primitives";
import { playFeedbackSound } from "@/components/private/feedback-sound";
import {
  formatLastSeenFr,
  usePresence,
} from "@/components/private/presence-context";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/types/private";

type ConversationItem = {
  id: string;
  subject: string;
  client_id?: string | null;
  case_id: string | null;
  last_message_at: string;
  clients?: {
    id?: string;
    display_name: string;
    user_id?: string | null;
    last_seen_at?: string | null;
  } | null;
  legal_cases?: { reference: string } | null;
};

type MessageItem = {
  id: string;
  conversation_id: string;
  sender_role: AppRole;
  body: string;
  is_auto_ack: boolean;
  delivery_status: string;
  sent_at: string;
};

function getInitials(label: string) {
  return (
    label
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "KM"
  );
}

function DeliveryTicks({
  status,
  isMine,
}: {
  status: string;
  isMine: boolean;
}) {
  if (!isMine) return null;
  if (status === "read") {
    return (
      <CheckCheck
        className="h-3.5 w-3.5 shrink-0 text-[#BAE6FD]"
        aria-label="Lu"
      />
    );
  }
  if (status === "delivered") {
    return (
      <CheckCheck
        className="h-3.5 w-3.5 shrink-0 text-white/75"
        aria-label="Reçu"
      />
    );
  }
  return (
    <Check
      className="h-3.5 w-3.5 shrink-0 text-white/75"
      aria-label="Envoyé"
    />
  );
}

export function MessagingWorkspace({
  role,
  conversations,
  messagesByConv,
  clients = [],
  cases = [],
}: {
  role: AppRole;
  conversations: ConversationItem[];
  messagesByConv: Record<string, MessageItem[]>;
  clients?: Array<{ id: string; display_name: string }>;
  cases?: Array<{ id: string; reference: string; title: string }>;
}) {
  const router = useRouter();
  const { isClientOnline, isUserOnline, getLastSeen } = usePresence();
  const [liveMessagesByConv, setLiveMessagesByConv] = React.useState<
    Record<string, MessageItem[]>
  >(messagesByConv);
  const [syncedLastSeenByClient, setSyncedLastSeenByClient] = React.useState<
    Record<string, string>
  >({});
  const [activeId, setActiveId] = React.useState<string>(
    conversations[0]?.id ?? ""
  );
  const channelRef = React.useRef<ReturnType<
    ReturnType<typeof createSupabaseBrowserClient>["channel"]
  > | null>(null);
  const hasMountedRef = React.useRef(false);

  React.useEffect(() => {
    setLiveMessagesByConv(messagesByConv);
  }, [messagesByConv]);

  // Synchronisation automatique temps réel (filet de sécurité garantissant la réception
  // instantanée même si Supabase Realtime/WebSocket ou postgres_changes est bloqué)
  React.useEffect(() => {
    let cancelled = false;

    const syncNow = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/messages/sync", {
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const json = (await res.json()) as {
          ok?: boolean;
          messages?: MessageItem[];
          lastSeenByClientId?: Record<string, string>;
        };
        if (!json.ok || !Array.isArray(json.messages) || cancelled) return;

        if (json.lastSeenByClientId) {
          setSyncedLastSeenByClient(json.lastSeenByClientId);
        }

        const grouped: Record<string, MessageItem[]> = {};
        for (const m of json.messages) {
          if (!grouped[m.conversation_id]) grouped[m.conversation_id] = [];
          grouped[m.conversation_id].push(m);
        }

        let gotNewFromOther = false;
        setLiveMessagesByConv((prev) => {
          const prevIds = new Set<string>();
          for (const list of Object.values(prev)) {
            for (const m of list) prevIds.add(m.id);
          }

          let changed = false;
          for (const m of json.messages!) {
            if (!prevIds.has(m.id)) {
              changed = true;
              if (
                hasMountedRef.current &&
                m.sender_role !== role &&
                !m.is_auto_ack
              ) {
                gotNewFromOther = true;
              }
            }
          }

          if (!changed) {
            // Vérifier si un statut delivery_status a changé
            for (const [convId, list] of Object.entries(grouped)) {
              const prevList = prev[convId] ?? [];
              if (prevList.length !== list.length) {
                changed = true;
                break;
              }
              for (let i = 0; i < list.length; i++) {
                if (prevList[i]?.delivery_status !== list[i]?.delivery_status) {
                  changed = true;
                  break;
                }
              }
              if (changed) break;
            }
          }

          return changed ? grouped : prev;
        });

        hasMountedRef.current = true;
        if (gotNewFromOther) {
          playFeedbackSound("info");
        }
      } catch {
        // Ignorer les erreurs réseau ponctuelles
      }
    };

    const initialTimer = window.setTimeout(syncNow, 600);
    const interval = window.setInterval(syncNow, 2500);
    const onFocus = () => syncNow();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);

    return () => {
      cancelled = true;
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [role]);

  const appendIncomingMessage = React.useCallback(
    (incoming: MessageItem, playSound = false) => {
      if (!incoming?.id || !incoming?.conversation_id) return;
      let added = false;
      setLiveMessagesByConv((prev) => {
        const list = prev[incoming.conversation_id] ?? [];
        if (list.some((m) => m.id === incoming.id)) return prev;
        added = true;
        return {
          ...prev,
          [incoming.conversation_id]: [...list, incoming],
        };
      });
      if (
        playSound &&
        added &&
        incoming.sender_role !== role &&
        !incoming.is_auto_ack
      ) {
        playFeedbackSound("info");
      }
    },
    [role]
  );

  // Chat en temps réel double couche : Broadcast instantané + Postgres Changes
  React.useEffect(() => {
    let supabase: ReturnType<typeof createSupabaseBrowserClient> | null = null;
    let channel: ReturnType<
      ReturnType<typeof createSupabaseBrowserClient>["channel"]
    > | null = null;
    try {
      supabase = createSupabaseBrowserClient();
      channel = supabase
        .channel("kma-messages-realtime", {
          config: { broadcast: { self: false } },
        })
        .on("broadcast", { event: "new_message" }, ({ payload }) => {
          const incoming = payload as MessageItem;
          appendIncomingMessage(incoming, true);
        })
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "messages" },
          (payload) => {
            const incoming = payload.new as MessageItem;
            appendIncomingMessage(incoming, true);
          }
        )
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "messages" },
          (payload) => {
            const updated = payload.new as MessageItem;
            if (!updated?.id || !updated?.conversation_id) return;
            setLiveMessagesByConv((prev) => {
              const list = prev[updated.conversation_id];
              if (!list) return prev;
              return {
                ...prev,
                [updated.conversation_id]: list.map((m) =>
                  m.id === updated.id ? { ...m, ...updated } : m
                ),
              };
            });
          }
        )
        .subscribe();
      channelRef.current = channel;
    } catch {
      // Realtime indisponible : on reste sur les rafraîchissements serveur
    }
    return () => {
      channelRef.current = null;
      if (channel && supabase) supabase.removeChannel(channel);
    };
  }, [appendIncomingMessage]);
  const [mobileShowChat, setMobileShowChat] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [reply, setReply] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [creating, setCreating] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [createError, setCreateError] = React.useState<string | null>(null);
  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: "success" | "error";
    message: string;
  }>({ open: false, variant: "success", message: "" });

  const endRef = React.useRef<HTMLDivElement>(null);

  const filteredConversations = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (cv) =>
        cv.subject.toLowerCase().includes(q) ||
        (cv.clients?.display_name ?? "").toLowerCase().includes(q) ||
        (cv.legal_cases?.reference ?? "").toLowerCase().includes(q)
    );
  }, [conversations, search]);

  const activeConv = conversations.find((c) => c.id === activeId) ?? null;

  // Filtrer les messages d'accusé automatique verbeux pour un fil propre façon WhatsApp
  const messages = React.useMemo(() => {
    if (!activeConv) return [];
    return (liveMessagesByConv[activeConv.id] ?? []).filter(
      (m) => !m.is_auto_ack
    );
  }, [activeConv, liveMessagesByConv]);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [activeId, messages.length]);

  function notify(variant: "success" | "error", message: string) {
    playFeedbackSound(variant);
    setToast({ open: true, variant, message });
  }

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      {/* Carte unifiée master-detail verrouillée dans le viewport (desktop & mobile) */}
      <div className="grid h-[calc(100dvh-252px)] max-h-[calc(100dvh-252px)] min-h-[360px] w-full max-w-full overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-white shadow-[var(--shadow-sm)] dark:border-[#223644] dark:bg-[#15232B] sm:h-[calc(100dvh-236px)] sm:max-h-[calc(100dvh-236px)] lg:h-[calc(100dvh-228px)] lg:max-h-[calc(100dvh-228px)] lg:min-h-[420px] lg:grid-cols-12">
        {/* COLONNE GAUCHE : Liste des conversations */}
        <aside
          className={cn(
            "flex h-full min-h-0 min-w-0 flex-col overflow-hidden border-border-subtle dark:border-[#223644] lg:col-span-4 lg:border-r",
            mobileShowChat ? "hidden lg:flex" : "flex"
          )}
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border-subtle px-4 py-3.5 dark:border-[#223644]">
            <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-soft">
              Discussions ({conversations.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setCreateError(null);
                setModalOpen(true);
              }}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-action-500 px-3 text-xs font-medium text-white shadow-[var(--shadow-sm)] transition-colors hover:bg-action-600 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nouvelle</span>
            </button>
          </div>

          <div className="border-b border-border-subtle px-3 py-2.5 dark:border-[#223644]">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-soft"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher..."
                aria-label="Rechercher une conversation"
                className="min-h-[38px] w-full rounded-full border border-border-subtle bg-surface py-1.5 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-soft focus:border-action-500 focus:bg-white focus:outline-none dark:border-[#243947] dark:bg-[#111E25] dark:text-[#EAF0F6]"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 divide-y divide-border-subtle overflow-y-auto overflow-x-hidden overscroll-contain dark:divide-[#223644]">
            {filteredConversations.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<MessageSquare className="h-5 w-5" aria-hidden="true" />}
                  title="Aucune conversation"
                  className="border-0 bg-transparent py-6"
                />
              </div>
            ) : (
              filteredConversations.map((cv) => {
                const isActive = cv.id === activeId;
                const displayName =
                  role === "AVOCAT" && cv.clients?.display_name
                    ? cv.clients.display_name
                    : cv.subject;
                const lastList = (liveMessagesByConv[cv.id] ?? []).filter(
                  (m) => !m.is_auto_ack
                );
                const lastMsg = lastList[lastList.length - 1];

                const isOnline =
                  role === "AVOCAT" &&
                  (isClientOnline(cv.clients?.id ?? cv.client_id) ||
                    isUserOnline(cv.clients?.user_id));

                return (
                  <button
                    key={cv.id}
                    type="button"
                    onClick={() => {
                      setActiveId(cv.id);
                      setMobileShowChat(true);
                    }}
                    className={cn(
                      "flex w-full min-w-0 items-center gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer",
                      isActive
                        ? "bg-blue-50 dark:bg-[#1E3A5F]/65"
                        : "hover:bg-surface dark:hover:bg-[#1A2C36]"
                    )}
                  >
                    <span className="relative shrink-0">
                      <span
                        className={cn(
                          "inline-flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold",
                          isActive
                            ? "bg-action-500 text-white"
                            : "bg-surface-tint text-muted dark:bg-[#1D303C] dark:text-[#C4D3E0]"
                        )}
                      >
                        {getInitials(displayName)}
                      </span>
                      {role === "AVOCAT" && isOnline && (
                        <span
                          aria-label="En ligne"
                          title="En ligne"
                          className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#15232B]"
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-foreground dark:text-[#EAF0F6]">
                          {displayName}
                        </p>
                        <span className="shrink-0 text-[11px] text-muted-soft">
                          {formatDateFr(cv.last_message_at)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted dark:text-[#B8C7D6]">
                        {role === "AVOCAT" && cv.clients?.display_name
                          ? cv.subject
                          : cv.legal_cases?.reference || "Conversation générale"}
                      </p>
                      {lastMsg && (
                        <div className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-soft">
                          {lastMsg.sender_role === role && (
                            <span className="text-action-500">
                              {lastMsg.delivery_status === "read" ? (
                                <CheckCheck className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <Check className="h-3 w-3" aria-hidden="true" />
                              )}
                            </span>
                          )}
                          <span className="truncate">{lastMsg.body}</span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* COLONNE DROITE : Fil de discussion fixe & scrollable en interne */}
        <section
          className={cn(
            "flex h-full min-h-0 min-w-0 flex-col overflow-hidden lg:col-span-8",
            !mobileShowChat ? "hidden lg:flex" : "flex"
          )}
        >
          {activeConv ? (
            <>
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-white px-4 py-3 dark:border-[#223644] dark:bg-[#15232B] sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    aria-label="Retour aux discussions"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground lg:hidden cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="relative shrink-0">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-action-500 text-xs font-bold text-white">
                      {getInitials(
                        role === "AVOCAT" && activeConv.clients?.display_name
                          ? activeConv.clients.display_name
                          : activeConv.subject
                      )}
                    </span>
                    {role === "AVOCAT" &&
                      (isClientOnline(
                        activeConv.clients?.id ?? activeConv.client_id
                      ) ||
                        isUserOnline(activeConv.clients?.user_id)) && (
                        <span
                          aria-label="En ligne"
                          className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#15232B]"
                        />
                      )}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-foreground dark:text-[#EAF0F6]">
                      {activeConv.subject}
                    </h2>
                    {role === "AVOCAT" ? (
                      (() => {
                        const activeOnline =
                          isClientOnline(
                            activeConv.clients?.id ?? activeConv.client_id
                          ) || isUserOnline(activeConv.clients?.user_id);
                        const clientKey =
                          activeConv.clients?.id ?? activeConv.client_id;
                        const lastSeenIso = getLastSeen(
                          clientKey,
                          activeConv.clients?.user_id,
                          (clientKey ? syncedLastSeenByClient[clientKey] : null) ??
                            activeConv.clients?.last_seen_at
                        );
                        const lastSeenText = formatLastSeenFr(lastSeenIso);
                        if (activeOnline) {
                          return (
                            <p className="truncate text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              En ligne
                            </p>
                          );
                        }
                        if (lastSeenText) {
                          return (
                            <p className="truncate text-xs text-muted-soft">
                              {lastSeenText}
                            </p>
                          );
                        }
                        return (
                          <p className="truncate text-xs text-muted-soft">
                            {activeConv.legal_cases?.reference
                              ? `Dossier ${activeConv.legal_cases.reference}`
                              : "Hors ligne"}
                          </p>
                        );
                      })()
                    ) : (
                      <p className="truncate text-xs text-muted-soft">
                        {activeConv.legal_cases?.reference
                          ? `Dossier ${activeConv.legal_cases.reference}`
                          : "Conversation générale"}
                      </p>
                    )}
                  </div>
                </div>

                {role === "AVOCAT" && (
                  <select
                    value={activeConv.case_id ?? ""}
                    onChange={async (e) => {
                      await attachConversationToCaseAction(
                        activeConv.id,
                        e.target.value || null
                      );
                      notify("success", "Dossier rattaché à la conversation.");
                      router.refresh();
                    }}
                    className="hidden min-h-[34px] max-w-[180px] rounded-full border border-border-subtle bg-surface px-3 text-xs font-medium text-foreground focus:border-action-500 focus:outline-none dark:border-[#243947] dark:bg-[#111E25] dark:text-[#EAF0F6] sm:block"
                  >
                    <option value="">Sans dossier</option>
                    {cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.reference}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overflow-x-hidden overscroll-contain bg-surface p-4 dark:bg-[#0D171C] sm:p-5">
                {messages.length === 0 ? (
                  <p className="py-16 text-center text-xs text-muted-soft">
                    Aucun message pour le moment. Commencez la discussion ci-dessous.
                  </p>
                ) : (
                  messages.map((m) => {
                    const isMine = m.sender_role === role;
                    return (
                      <div
                        key={m.id}
                        className={cn(
                          "flex",
                          isMine ? "justify-end" : "justify-start"
                        )}
                      >
                        <div
                          className={cn(
                            "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-xs sm:max-w-[72%]",
                            isMine
                              ? "rounded-br-sm bg-action-500 text-white"
                              : "rounded-bl-sm border border-border-subtle bg-white text-foreground dark:border-[#223644] dark:bg-[#15232B] dark:text-[#EAF0F6]"
                          )}
                        >
                          <p className="whitespace-pre-line leading-relaxed">
                            {m.body}
                          </p>
                          <div
                            className={cn(
                              "mt-1 flex items-center justify-end gap-1 text-[10px]",
                              isMine ? "text-white/80" : "text-muted-soft"
                            )}
                          >
                            <span>{formatDateFr(m.sent_at, true)}</span>
                            <DeliveryTicks
                              status={m.delivery_status}
                              isMine={isMine}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!reply.trim() || sending) return;
                  setSending(true);
                  const res = await sendMessageAction(activeConv.id, reply);
                  setSending(false);
                  if (res.ok) {
                    if (res.data) {
                      appendIncomingMessage(res.data, false);
                      channelRef.current
                        ?.send({
                          type: "broadcast",
                          event: "new_message",
                          payload: res.data,
                        })
                        .catch(() => undefined);
                    }
                    setReply("");
                    playFeedbackSound("success");
                  } else {
                    notify("error", res.message);
                  }
                }}
                className="flex shrink-0 items-center gap-2 border-t border-border-subtle bg-white p-3 dark:border-[#223644] dark:bg-[#15232B]"
              >
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Écrire un message…"
                  className="min-h-[42px] flex-1 rounded-full border border-border-subtle bg-surface px-4 text-sm text-foreground placeholder:text-muted-soft focus:border-action-500 focus:bg-white focus:outline-none dark:border-[#243947] dark:bg-[#111E25] dark:text-[#EAF0F6]"
                />
                <button
                  type="submit"
                  disabled={sending || !reply.trim()}
                  aria-busy={sending || undefined}
                  aria-label={sending ? "Envoi en cours…" : "Envoyer le message"}
                  title={sending ? "Envoi en cours…" : "Envoyer"}
                  className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-action-500 text-white shadow-[var(--shadow-sm)] transition-all hover:bg-action-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8">
              <EmptyState
                icon={<MessageSquare className="h-6 w-6" aria-hidden="true" />}
                title="Sélectionnez une discussion"
                description="Choisissez un échange dans la liste ou démarrez une nouvelle conversation."
              />
            </div>
          )}
        </section>
      </div>

      {/* Modale nouvelle conversation */}
      <AppModal
        open={modalOpen}
        onClose={() => !creating && setModalOpen(false)}
        title="Nouvelle conversation"
        size="md"
      >
        {createError && (
          <div className="mb-4">
            <FeedbackBanner tone="error" message={createError} />
          </div>
        )}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            setCreating(true);
            setCreateError(null);
            const res = await createConversationAction(fd);
            setCreating(false);
            if (res.ok && res.data?.id) {
              form.reset();
              setModalOpen(false);
              setActiveId(res.data.id);
              setMobileShowChat(true);
              notify("success", res.message || "Conversation démarrée.");
              router.refresh();
            } else {
              playFeedbackSound("error");
              setCreateError(res.message);
            }
          }}
          className="space-y-4"
        >
          {role === "AVOCAT" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-foreground">
                Client *
              </label>
              <select name="client_id" required className={selectClass}>
                <option value="">Sélectionner un client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.display_name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground">
              Dossier (optionnel)
            </label>
            <select name="case_id" className={selectClass}>
              <option value="">Conversation générale</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.reference} — {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground">
              Objet *
            </label>
            <input
              name="subject"
              required
              placeholder="Ex. : Suivi de votre dossier"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground">
              Message *
            </label>
            <textarea
              name="body"
              required
              rows={4}
              placeholder="Rédigez votre message…"
              className={textareaClass}
            />
          </div>
          <div className="flex justify-end gap-2.5 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={creating}
              className="btn-secondary"
            >
              Annuler
            </button>
            <LoadingButton
              type="submit"
              size="sm"
              loading={creating}
              loadingText="Envoi…"
              leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
              variant="primary"
            >
              Démarrer
            </LoadingButton>
          </div>
        </form>
      </AppModal>

      <FloatingToast
        open={toast.open}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
