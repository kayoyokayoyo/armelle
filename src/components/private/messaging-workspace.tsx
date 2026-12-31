"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Plus, Send } from "lucide-react";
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
  StatusBadge,
  SuccessModal,
  formatDateFr,
} from "@/components/private/ui";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/types/private";

type ConversationItem = {
  id: string;
  subject: string;
  case_id: string | null;
  last_message_at: string;
  clients?: { display_name: string } | null;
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

const DELIVERY_LABELS: Record<string, string> = {
  sent: "Envoyé",
  delivered: "Reçu",
  read: "Lu",
};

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
  const [activeId, setActiveId] = React.useState<string>(
    conversations[0]?.id ?? ""
  );
  const [reply, setReply] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [creating, setCreating] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [createError, setCreateError] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const endRef = React.useRef<HTMLDivElement>(null);

  const activeConv = conversations.find((c) => c.id === activeId) ?? null;
  const messages = activeConv ? messagesByConv[activeConv.id] ?? [] : [];

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [activeId, messages.length]);

  return (
    <div className="space-y-4">
      {error && <FeedbackBanner tone="error" message={error} />}

      <div className="grid grid-cols-1 gap-4 lg:h-[calc(100vh-220px)] lg:min-h-[480px] lg:grid-cols-12">
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white dark:border-white/10 dark:bg-[#15252b] lg:col-span-4">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border-subtle bg-surface/60 px-4 py-3 dark:border-white/10 dark:bg-[#122126]">
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground dark:text-slate-100">
              Conversations ({conversations.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setCreateError(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-action-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-action-600"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nouvelle</span>
            </button>
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
            {conversations.length === 0 ? (
              <div className="py-6">
                <EmptyState
                  icon={<MessageSquare className="h-5 w-5" aria-hidden="true" />}
                  title="Aucune conversation"
                  description="Démarrez un échange sécurisé."
                  className="border-0 bg-transparent py-4"
                />
              </div>
            ) : (
              conversations.map((cv) => {
                const isActive = cv.id === activeId;
                return (
                  <button
                    key={cv.id}
                    type="button"
                    onClick={() => setActiveId(cv.id)}
                    className={cn(
                      "w-full rounded-xl border px-3.5 py-2.5 text-left transition-all",
                      isActive
                        ? "border-action-400 bg-action-100 text-foreground shadow-xs dark:border-action-400/60 dark:bg-action-500/20 dark:text-white"
                        : "border-transparent bg-transparent text-foreground hover:border-border-subtle hover:bg-surface dark:text-slate-200 dark:hover:border-white/10 dark:hover:bg-white/5"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold">
                        {cv.subject}
                      </p>
                      <span className="shrink-0 text-[0.62rem] font-medium text-muted-soft dark:text-slate-400">
                        {formatDateFr(cv.last_message_at)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-soft dark:text-slate-300">
                      {role === "AVOCAT" && cv.clients?.display_name
                        ? `${cv.clients.display_name} · `
                        : ""}
                      {cv.legal_cases?.reference || "Générale"}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="flex min-h-[420px] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white dark:border-white/10 dark:bg-[#15252b] lg:col-span-8 lg:min-h-0">
          {activeConv ? (
            <>
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-surface/60 px-5 py-3 dark:border-white/10 dark:bg-[#122126]">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-bold text-foreground dark:text-white">
                    {activeConv.subject}
                  </h2>
                  <p className="truncate text-xs text-muted-soft dark:text-slate-300">
                    {activeConv.legal_cases?.reference
                      ? `Liée au dossier ${activeConv.legal_cases.reference}`
                      : "Conversation générale"}
                  </p>
                </div>
                {role === "AVOCAT" && (
                  <select
                    value={activeConv.case_id ?? ""}
                    onChange={async (e) => {
                      await attachConversationToCaseAction(
                        activeConv.id,
                        e.target.value || null
                      );
                      router.refresh();
                    }}
                    className="rounded-md border border-border-strong bg-white px-3 py-1.5 text-xs font-medium text-foreground focus:border-action-500 focus:outline-none dark:border-white/15 dark:bg-[#15252b] dark:text-slate-100"
                  >
                    <option value="">Rattacher à un dossier…</option>
                    {cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.reference}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-surface/70 p-4 dark:bg-[#0e1a1e] sm:p-5">
                {messages.length === 0 ? (
                  <p className="py-12 text-center text-xs text-muted-soft dark:text-slate-400">
                    Aucun message dans cette conversation.
                  </p>
                ) : (
                  messages.map((m) => {
                    const isMine = m.sender_role === role && !m.is_auto_ack;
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
                            "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-xs sm:max-w-[75%]",
                            m.is_auto_ack
                              ? "border border-action-200 bg-action-100 text-foreground dark:border-action-400/40 dark:bg-action-500/20 dark:text-slate-100"
                              : isMine
                              ? "bg-action-500 text-white"
                              : "border border-border-subtle bg-white text-foreground dark:border-white/10 dark:bg-[#192d34] dark:text-slate-100"
                          )}
                        >
                          {m.is_auto_ack && (
                            <div className="mb-1">
                              <StatusBadge
                                label="Accusé automatique"
                                tone="info"
                              />
                            </div>
                          )}
                          <p className="whitespace-pre-line leading-relaxed">
                            {m.body}
                          </p>
                          <p
                            className={cn(
                              "mt-1 text-[0.64rem]",
                              isMine
                                ? "text-blue-100"
                                : "text-muted-soft dark:text-slate-300"
                            )}
                          >
                            {formatDateFr(m.sent_at, true)} ·{" "}
                            {DELIVERY_LABELS[m.delivery_status] ??
                              m.delivery_status}
                          </p>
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
                  setError(null);
                  const res = await sendMessageAction(activeConv.id, reply);
                  setSending(false);
                  if (res.ok) {
                    setReply("");
                    router.refresh();
                  } else {
                    setError(res.message);
                  }
                }}
                className="flex shrink-0 items-center gap-2 border-t border-border-subtle bg-white p-3 dark:border-white/10 dark:bg-[#122126]"
              >
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Écrire un message…"
                  className="flex-1 rounded-md border border-border-strong bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-muted-soft focus:border-action-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#192d34] dark:text-slate-100 dark:placeholder:text-slate-400"
                />
                <LoadingButton
                  type="submit"
                  size="sm"
                  loading={sending}
                  loadingText="Envoi…"
                  leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
                  className="px-4 py-2.5"
                >
                  Envoyer
                </LoadingButton>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8">
              <EmptyState
                icon={<MessageSquare className="h-6 w-6" aria-hidden="true" />}
                title="Sélectionnez une conversation"
                description="Choisissez un fil à gauche ou démarrez une nouvelle conversation."
              />
            </div>
          )}
        </div>
      </div>

      {/* Modale nouvelle conversation */}
      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nouvelle conversation"
        description="Initiez un échange sécurisé."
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
              setSuccessMsg(res.message);
              router.refresh();
            } else {
              setCreateError(res.message);
            }
          }}
          className="space-y-4"
        >
          {role === "AVOCAT" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-900">
                Client *
              </label>
              <select
                name="client_id"
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              >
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
            <label className="mb-1.5 block text-xs font-semibold text-navy-900">
              Dossier (optionnel)
            </label>
            <select
              name="case_id"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
            >
              <option value="">Conversation générale</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.reference} — {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy-900">
              Objet *
            </label>
            <input
              name="subject"
              required
              placeholder="Ex. : Suivi de votre dossier"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy-900">
              Message *
            </label>
            <textarea
              name="body"
              required
              rows={4}
              placeholder="Rédigez votre message…"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-navy-950 hover:bg-slate-50"
            >
              Annuler
            </button>
            <LoadingButton
              type="submit"
              size="sm"
              loading={creating}
              loadingText="Envoi..."
              leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Démarrer l&apos;échange
            </LoadingButton>
          </div>
        </form>
      </AppModal>

      <SuccessModal
        open={Boolean(successMsg)}
        onClose={() => setSuccessMsg(null)}
        title="Conversation créée"
        message={successMsg ?? "Votre conversation a bien été ouverte."}
        confirmLabel="Voir l'échange"
      />
    </div>
  );
}
