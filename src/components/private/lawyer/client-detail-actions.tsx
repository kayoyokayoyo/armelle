"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Copy, Mail, MapPin, Pencil, Phone, ShieldAlert } from "lucide-react";
import {
  inviteClientAction,
  revokeClientInvitationAction,
  setClientAccessStatusAction,
  updateClientAction,
} from "@/app/espace-avocat/actions";
import {
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  formatDateFr,
  inputClass,
  textareaClass,
} from "@/components/private/ui";
import { ConfirmModal } from "@/design-system/components/primitives";
import { playFeedbackSound } from "@/components/private/feedback-sound";

const PORTAL_STATUS_META: Record<
  string,
  { label: string; tone: "success" | "warning" | "error" | "neutral" }
> = {
  active: { label: "Actif", tone: "success" },
  invited: { label: "Invité", tone: "warning" },
  suspended: { label: "Suspendu", tone: "error" },
  revoked: { label: "Révoqué", tone: "error" },
};

const INVITATION_STATUS_META: Record<
  string,
  { label: string; tone: "success" | "warning" | "neutral" }
> = {
  accepted: { label: "Acceptée", tone: "success" },
  pending: { label: "En attente", tone: "warning" },
  expired: { label: "Expirée", tone: "neutral" },
  revoked: { label: "Révoquée", tone: "neutral" },
};

export function ClientDetailActions({
  client,
  invitations,
}: {
  client: {
    id: string;
    display_name: string;
    email: string | null;
    phone: string | null;
    whatsapp: string | null;
    address: string | null;
    city: string | null;
    province: string | null;
    internal_notes: string | null;
    portal_status: string | null;
    user_id: string | null;
  };
  invitations: Array<{
    id: string;
    email: string;
    status: string;
    expires_at: string;
    created_at: string;
  }>;
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState(false);
  const [inviteEmail, setInviteEmail] = React.useState(client.email ?? "");
  const [activationUrl, setActivationUrl] = React.useState<string | null>(null);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [confirmAction, setConfirmAction] = React.useState<
    | { type: "access"; status: "active" | "suspended" | "revoked" }
    | { type: "revoke_inv"; invId: string; email: string }
    | null
  >(null);

  const isActiveAccount = client.portal_status === "active";
  const portalMeta = PORTAL_STATUS_META[client.portal_status ?? ""] ?? {
    label: "Sans compte",
    tone: "neutral" as const,
  };

  async function handleCopyActivationUrl() {
    if (!activationUrl) return;
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(activationUrl);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = activationUrl;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "-9999px";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        copied = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await updateClientAction(client.id, new FormData(e.currentTarget));
    setBusy(false);
    setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
    if (res.ok) {
      setEditing(false);
      router.refresh();
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    setActivationUrl(null);
    const res = await inviteClientAction(client.id, inviteEmail);
    setBusy(false);
    setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
    if (res.ok && res.data?.activationUrl) {
      setActivationUrl(res.data.activationUrl);
      router.refresh();
    }
  }

  async function handleAccess(status: "active" | "suspended" | "revoked") {
    setBusy(true);
    setFeedback(null);
    const res = await setClientAccessStatusAction(client.id, status);
    setBusy(false);
    playFeedbackSound(res.ok ? "success" : "error");
    setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
    if (res.ok) router.refresh();
  }

  async function handleRevoke(invId: string) {
    setBusy(true);
    const res = await revokeClientInvitationAction(client.id, invId);
    setBusy(false);
    playFeedbackSound(res.ok ? "success" : "error");
    setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
    if (res.ok) router.refresh();
  }

  const fullLocation = [client.address, client.city, client.province]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-6">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}

      <Panel
        title="Informations de la fiche"
        action={
          !editing ? (
            <button
              type="button"
              onClick={() => {
                setFeedback(null);
                setEditing(true);
              }}
              className="btn-secondary"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Modifier</span>
            </button>
          ) : undefined
        }
      >
        {!editing ? (
          <div className="space-y-4">
            <dl className="divide-y divide-border-subtle">
              <div className="flex flex-col gap-0.5 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="text-xs font-medium text-muted-soft">
                  Nom / Raison sociale
                </dt>
                <dd className="text-sm font-semibold text-foreground sm:text-right">
                  {client.display_name}
                </dd>
              </div>

              <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="text-xs font-medium text-muted-soft">Email</dt>
                <dd className="text-sm sm:text-right">
                  {client.email ? (
                    <a
                      href={`mailto:${client.email}`}
                      className="inline-flex items-center gap-1.5 font-medium text-action-500 hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{client.email}</span>
                    </a>
                  ) : (
                    <span className="text-muted-soft">Non renseigné</span>
                  )}
                </dd>
              </div>

              <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="text-xs font-medium text-muted-soft">Téléphone</dt>
                <dd className="text-sm sm:text-right">
                  {client.phone ? (
                    <a
                      href={`tel:${client.phone}`}
                      className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-action-500"
                    >
                      <Phone
                        className="h-3.5 w-3.5 shrink-0 text-muted-soft"
                        aria-hidden="true"
                      />
                      <span>{client.phone}</span>
                    </a>
                  ) : (
                    <span className="text-muted-soft">Non renseigné</span>
                  )}
                </dd>
              </div>

              <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="text-xs font-medium text-muted-soft">WhatsApp</dt>
                <dd className="text-sm text-foreground sm:text-right">
                  {client.whatsapp || (
                    <span className="text-muted-soft">Non renseigné</span>
                  )}
                </dd>
              </div>

              <div className="flex flex-col gap-0.5 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="text-xs font-medium text-muted-soft">
                  Localisation
                </dt>
                <dd className="flex items-center gap-1.5 text-sm text-foreground sm:justify-end">
                  {fullLocation ? (
                    <>
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-muted-soft"
                        aria-hidden="true"
                      />
                      <span>{fullLocation}</span>
                    </>
                  ) : (
                    <span className="text-muted-soft">Non renseignée</span>
                  )}
                </dd>
              </div>
            </dl>

            {client.internal_notes && (
              <div className="rounded-[var(--radius-md)] border border-warning-border bg-warning-bg p-3.5 dark:border-[#F59E0B]/40 dark:bg-[#451A03]/45">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-warning dark:text-[#FDE68A]">
                  Notes internes (privées)
                </p>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-foreground dark:text-[#E2E8F0]">
                  {client.internal_notes}
                </p>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#18293A]">
                  Nom / Raison sociale
                </label>
                <input
                  name="display_name"
                  defaultValue={client.display_name}
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#18293A]">
                  Email
                </label>
                <input
                  name="email"
                  type="email"
                  defaultValue={client.email ?? ""}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#18293A]">
                  Téléphone
                </label>
                <input
                  name="phone"
                  defaultValue={client.phone ?? ""}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#18293A]">
                  WhatsApp
                </label>
                <input
                  name="whatsapp"
                  defaultValue={client.whatsapp ?? ""}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#18293A]">
                  Ville
                </label>
                <input
                  name="city"
                  defaultValue={client.city ?? "Kolwezi"}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#18293A]">
                  Province
                </label>
                <input
                  name="province"
                  defaultValue={client.province ?? "Lualaba"}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#18293A]">
                Adresse
              </label>
              <input
                name="address"
                defaultValue={client.address ?? ""}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#18293A]">
                Notes internes (invisibles pour le client)
              </label>
              <textarea
                name="internal_notes"
                rows={3}
                defaultValue={client.internal_notes ?? ""}
                className={textareaClass}
              />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E4EAF1] pt-4">
              <button
                type="button"
                disabled={busy}
                onClick={() => setEditing(false)}
                className="btn-secondary"
              >
                Annuler
              </button>
              <LoadingButton
                type="submit"
                loading={busy}
                loadingText="Enregistrement…"
                className="btn-primary"
              >
                Enregistrer
              </LoadingButton>
            </div>
          </form>
        )}
      </Panel>

      <Panel
        title="Compte portail"
        action={
          <StatusBadge label={portalMeta.label} tone={portalMeta.tone} />
        }
      >
        <div className="space-y-4">
          {isActiveAccount ? (
            <div className="flex items-start gap-3 rounded-xl border border-[#A7E8CB] bg-[#ECFDF5] px-4 py-3 text-xs text-[#0F7652]">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Le compte client est déjà activé.
                </p>
                <p className="mt-0.5 text-[#0F7652]/85">
                  Aucune nouvelle invitation n&apos;est nécessaire.
                </p>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleInvite}
              className="flex flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Email du client pour l'invitation"
                className={inputClass}
              />
              <LoadingButton
                type="submit"
                loading={busy}
                loadingText="Envoi…"
                className="btn-primary"
              >
                {client.portal_status === "invited"
                  ? "Renvoyer l'invitation"
                  : "Inviter au portail"}
              </LoadingButton>
            </form>
          )}

          {activationUrl && !isActiveAccount && (
            <div className="rounded-xl border border-[#B6D4F0] bg-[#EDF4FB] p-4 text-xs text-[#18293A]">
              <p className="font-semibold">
                Lien d&apos;activation individuel (expire dans 7 jours) :
              </p>
              <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                <input
                  readOnly
                  value={activationUrl}
                  onFocus={(e) => e.target.select()}
                  className="h-[42px] flex-1 rounded-md border border-[#CFD9E4] bg-white px-3 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={handleCopyActivationUrl}
                  className="btn-secondary"
                >
                  {copiedLink ? (
                    <>
                      <Check
                        className="h-4 w-4 text-[#0F7652]"
                        aria-hidden="true"
                      />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {client.user_id && (
            <div className="flex flex-wrap items-center gap-2.5 border-t border-[#E4EAF1] pt-4">
              {client.portal_status !== "active" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    setConfirmAction({ type: "access", status: "active" })
                  }
                  className="btn-secondary"
                >
                  Réactiver l&apos;accès
                </button>
              )}
              {client.portal_status !== "suspended" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    setConfirmAction({ type: "access", status: "suspended" })
                  }
                  className="btn-secondary"
                >
                  <ShieldAlert
                    className="h-4 w-4 text-warning"
                    aria-hidden="true"
                  />
                  <span>Suspendre l&apos;accès</span>
                </button>
              )}
              {client.portal_status !== "revoked" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    setConfirmAction({ type: "access", status: "revoked" })
                  }
                  className="btn-secondary"
                >
                  <ShieldAlert
                    className="h-4 w-4 text-error"
                    aria-hidden="true"
                  />
                  <span>Révoquer l&apos;accès</span>
                </button>
              )}
            </div>
          )}

          {invitations.length > 0 && (
            <div className="border-t border-[#E4EAF1] pt-4">
              <p className="mb-2.5 text-xs font-semibold text-[#4A5A6B]">
                Historique des invitations
              </p>
              <div className="divide-y divide-[#E4EAF1] overflow-hidden rounded-xl border border-[#E4EAF1] bg-[#F8FAFC]">
                {invitations.map((inv) => {
                  const invMeta = INVITATION_STATUS_META[inv.status] ?? {
                    label: inv.status,
                    tone: "neutral" as const,
                  };
                  return (
                    <div
                      key={inv.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-[#18293A]">
                          {inv.email}
                        </span>
                        <span className="ml-2 text-[#64748B]">
                          Expire le {formatDateFr(inv.expires_at)}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <StatusBadge
                          label={invMeta.label}
                          tone={invMeta.tone}
                        />
                        {inv.status === "pending" && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                type: "revoke_inv",
                                invId: inv.id,
                                email: inv.email,
                              })
                            }
                            className="text-xs font-semibold text-error hover:underline cursor-pointer"
                          >
                            Révoquer
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Panel>

      <ConfirmModal
        open={Boolean(confirmAction)}
        onClose={() => !busy && setConfirmAction(null)}
        loading={busy}
        confirmVariant={
          confirmAction?.type === "access" && confirmAction.status === "active"
            ? "primary"
            : "danger"
        }
        confirmLabel={
          confirmAction?.type === "revoke_inv"
            ? "Révoquer"
            : confirmAction?.status === "suspended"
            ? "Suspendre"
            : confirmAction?.status === "revoked"
            ? "Révoquer"
            : "Réactiver"
        }
        title={
          confirmAction?.type === "revoke_inv"
            ? "Révoquer cette invitation ?"
            : confirmAction?.status === "suspended"
            ? "Suspendre l'accès client ?"
            : confirmAction?.status === "revoked"
            ? "Révoquer définitivement l'accès ?"
            : "Réactiver l'accès client ?"
        }
        description={
          confirmAction?.type === "revoke_inv"
            ? `Le lien envoyé à ${confirmAction.email} ne sera plus utilisable.`
            : confirmAction?.status === "suspended"
            ? `${client.display_name} ne pourra plus se connecter temporairement.`
            : confirmAction?.status === "revoked"
            ? `Attention : l'accès au portail de ${client.display_name} sera immédiatement coupé.`
            : `${client.display_name} pourra de nouveau accéder à son espace client.`
        }
        onConfirm={async () => {
          if (!confirmAction) return;
          if (confirmAction.type === "revoke_inv") {
            await handleRevoke(confirmAction.invId);
          } else {
            await handleAccess(confirmAction.status);
          }
          setConfirmAction(null);
        }}
      />
    </div>
  );
}
