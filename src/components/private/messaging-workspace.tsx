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
  inputClass,
  selectClass,
  textareaClass,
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

      <div className="grid grid-cols-1 gap-4 lg:h-[calc(100vh-230px)] lg:min-h-[500px] lg:grid-cols-12">
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-[var(--shadow-card)] lg:col-span-4">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border-subtle bg-white px-4 py-3.5">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-foreground">
              Conversations ({conversations.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setCreateError(null);
                setModalOpen(true);
              }}
              className="btn-primary"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Nouvelle</span>
            </button>
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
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
                      "w-full rounded-xl border px-3.5 py-3 text-left transition-all",
                      isActive
                        ? "border-info-border bg-info-bg/80 shadow-2xs"
                        : "border-transparent bg-transparent hover:border-border-subtle hover:bg-surface"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {cv.subject}
                      </p>
                      <span className="shrink-0 text-[0.65rem] font-medium text-muted-soft">
                        {formatDateFr(cv.last_message_at)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-soft">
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

        <div className="flex min-h-[420px] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-[var(--shadow-card)] lg:col-span-8 lg:min-h-0">
          {activeConv ? (
            <>
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-white px-5 py-3.5">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-sm font-bold text-foreground">
                    {activeConv.subject}
                  </h2>
                  <p className="truncate text-xs text-muted-soft">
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
                    className="h-9 rounded-md border border-border-strong bg-white px-3 text-xs font-medium text-foreground focus:border-action-500 focus:outline-none focus:ring-2 focus:ring-action-500/15"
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

              <div className="flex-1 space-y-3 overflow-y-auto bg-surface/65 p-4 sm:p-5">
                {messages.length === 0 ? (
                  <p className="py-12 text-center text-xs text-muted-soft">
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
                            "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs sm:max-w-[75%]",
                            m.is_auto_ack
                              ? "border border-info-border bg-info-bg text-foreground"
                              : isMine
                              ? "bg-navy-950 text-white"
                              : "border border-border-subtle bg-white text-foreground"
                          )}
                        >
                          {m.is_auto_ack && (
                            <div className="mb-1.5">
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
                              "mt-1 text-[0.65rem]",
                              isMine ? "text-slate-300" : "text-muted-soft"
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
                className="flex shrink-0 items-center gap-2.5 border-t border-border-subtle bg-white p-3.5"
              >
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Écrire un message…"
                  className={inputClass}
                />
                <LoadingButton
                  type="submit"
                  loading={sending}
                  loadingText="Envoi…"
                  leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                  className="btn-primary"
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
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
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
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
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
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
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
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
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
              className="btn-secondary"
            >
              Annuler
            </button>
            <LoadingButton
              type="submit"
              loading={creating}
              loadingText="Envoi…"
              leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
              className="btn-primary"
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
