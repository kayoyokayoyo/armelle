"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Mail, Pencil, Phone } from "lucide-react";
import {
  inviteClientAction,
  revokeClientInvitationAction,
  setClientAccessStatusAction,
  updateClientAction,
} from "@/app/espace-avocat/actions";
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";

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
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);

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
    setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
    if (res.ok) router.refresh();
  }

  async function handleRevoke(invId: string) {
    setBusy(true);
    const res = await revokeClientInvitationAction(client.id, invId);
    setBusy(false);
    setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
    if (res.ok) router.refresh();
  }

  const inputClass =
    "mt-1 w-full rounded-sm border border-stone-300 bg-ivory-50 px-3 py-2 text-sm text-navy-950 focus:border-gold-500 focus:outline-none";

  const fullLocation = [client.address, client.city, client.province]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-6">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      {/* Fiche client (lecture seule par défaut) */}
      <div className="rounded border border-stone-200 bg-ivory-50">
        <div className="flex items-center justify-between gap-3 border-b border-stone-200 px-6 py-4">
          <h2 className="text-sm font-semibold text-navy-950">
            Informations de la fiche
          </h2>
          {!editing && (
            <button
              type="button"
              onClick={() => {
                setFeedback(null);
                setEditing(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-sm border border-stone-300 bg-ivory-50 px-3 py-1.5 text-xs font-semibold text-navy-950 transition-colors hover:border-gold-500 hover:text-gold-600"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Modifier</span>
            </button>
          )}
        </div>

        {!editing ? (
          <dl className="divide-y divide-stone-200 px-6">
            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Nom / Raison sociale
              </dt>
              <dd className="text-sm font-semibold text-navy-950">
                {client.display_name}
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Email
              </dt>
              <dd className="text-sm text-navy-950">
                {client.email ? (
                  <a
                    href={`mailto:${client.email}`}
                    className="inline-flex items-center gap-1.5 font-medium text-gold-600 hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{client.email}</span>
                  </a>
                ) : (
                  <span className="text-stone-400">Non renseigné</span>
                )}
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Téléphone
              </dt>
              <dd className="text-sm text-navy-950">
                {client.phone ? (
                  <a
                    href={`tel:${client.phone}`}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-gold-600"
                  >
                    <Phone className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                    <span>{client.phone}</span>
                  </a>
                ) : (
                  <span className="text-stone-400">Non renseigné</span>
                )}
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                WhatsApp
              </dt>
              <dd className="text-sm text-navy-950">
                {client.whatsapp || <span className="text-stone-400">Non renseigné</span>}
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Localisation
              </dt>
              <dd className="text-sm text-navy-950">
                {fullLocation || <span className="text-stone-400">Non renseignée</span>}
              </dd>
            </div>
            {client.internal_notes && (
              <div className="py-4">
                <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Notes internes (privées)
                </dt>
                <dd className="mt-2 whitespace-pre-line rounded-sm bg-ivory-100/70 p-3 text-sm leading-relaxed text-stone-700">
                  {client.internal_notes}
                </dd>
              </div>
            )}
          </dl>
        ) : (
          <form onSubmit={handleUpdate} className="space-y-4 px-6 py-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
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
                <label className="block text-xs font-semibold text-navy-900">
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
                <label className="block text-xs font-semibold text-navy-900">
                  Téléphone
                </label>
                <input
                  name="phone"
                  defaultValue={client.phone ?? ""}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  WhatsApp
                </label>
                <input
                  name="whatsapp"
                  defaultValue={client.whatsapp ?? ""}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Ville
                </label>
                <input
                  name="city"
                  defaultValue={client.city ?? "Kolwezi"}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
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
              <label className="block text-xs font-semibold text-navy-900">
                Adresse
              </label>
              <input
                name="address"
                defaultValue={client.address ?? ""}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Notes internes (invisibles pour le client)
              </label>
              <textarea
                name="internal_notes"
                rows={3}
                defaultValue={client.internal_notes ?? ""}
                className={inputClass}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="rounded-sm bg-navy-950 px-4 py-2 text-xs font-semibold text-ivory-50 transition-colors hover:bg-navy-800 disabled:opacity-60"
              >
                {busy ? "Enregistrement…" : "Enregistrer"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setEditing(false)}
                className="rounded-sm border border-stone-300 bg-ivory-50 px-4 py-2 text-xs font-semibold text-navy-950 transition-colors hover:bg-ivory-100"
              >
                Annuler
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Compte portail & invitations */}
      <div className="space-y-4 rounded border border-stone-200 bg-ivory-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-navy-950">
            Compte portail & invitations
          </h2>
          <StatusBadge
            label={client.portal_status ?? "Sans compte"}
            tone={
              client.portal_status === "active"
                ? "success"
                : client.portal_status === "invited"
                  ? "warning"
                  : client.portal_status === "suspended" ||
                      client.portal_status === "revoked"
                    ? "error"
                    : "neutral"
            }
          />
        </div>

        <form onSubmit={handleInvite} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            required
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="Email du client pour l'invitation"
            className="flex-1 rounded-sm border border-stone-300 bg-ivory-50 px-3 py-2 text-sm focus:border-gold-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-sm bg-gold-500 px-4 py-2 text-xs font-semibold text-ivory-50 transition-colors hover:bg-gold-600 disabled:opacity-60"
          >
            Envoyer / Renvoyer une invitation
          </button>
        </form>

        {activationUrl && (
          <div className="rounded-sm border border-info-border bg-info-bg p-3.5 text-xs text-navy-950">
            <p className="font-semibold">
              Lien d&apos;activation individuel (expire dans 7 jours) :
            </p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                readOnly
                value={activationUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 rounded-sm border border-stone-300 bg-ivory-50 px-2.5 py-2 font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleCopyActivationUrl}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm border border-stone-300 bg-ivory-50 px-3.5 py-2 text-xs font-semibold text-navy-950 transition-colors hover:border-gold-500 hover:text-gold-600"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copier le lien</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {client.user_id && (
          <div className="flex flex-wrap gap-2 border-t border-stone-200 pt-3">
            {client.portal_status !== "active" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAccess("active")}
                className="rounded-sm border border-success-border bg-success-bg px-3 py-1.5 text-xs font-semibold text-success"
              >
                Réactiver l&apos;accès
              </button>
            )}
            {client.portal_status !== "suspended" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAccess("suspended")}
                className="rounded-sm border border-warning-border bg-warning-bg px-3 py-1.5 text-xs font-semibold text-warning"
              >
                Suspendre l&apos;accès
              </button>
            )}
            {client.portal_status !== "revoked" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAccess("revoked")}
                className="rounded-sm border border-error-border bg-error-bg px-3 py-1.5 text-xs font-semibold text-error"
              >
                Révoquer l&apos;accès
              </button>
            )}
          </div>
        )}

        {invitations.length > 0 && (
          <div className="border-t border-stone-200 pt-3">
            <p className="mb-2 text-xs font-semibold text-stone-600">
              Historique des invitations
            </p>
            <div className="divide-y divide-stone-200 rounded-sm border border-stone-200 bg-ivory-100/50">
              {invitations.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-medium text-navy-950">{inv.email}</span>
                    <span className="ml-2 text-stone-500">
                      Expire le {formatDateFr(inv.expires_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={inv.status}
                      tone={
                        inv.status === "accepted"
                          ? "success"
                          : inv.status === "pending"
                            ? "warning"
                            : "neutral"
                      }
                    />
                    {inv.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(inv.id)}
                        className="text-xs font-semibold text-error hover:underline"
                      >
                        Révoquer
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
