"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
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
  const [inviteEmail, setInviteEmail] = React.useState(client.email ?? "");
  const [activationUrl, setActivationUrl] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await updateClientAction(client.id, new FormData(e.currentTarget));
    setBusy(false);
    setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
    if (res.ok) router.refresh();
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

  return (
    <div className="space-y-6">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      <form onSubmit={handleUpdate} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-navy-950">Informations de la fiche</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-navy-900">Nom / Raison sociale</label>
            <input
              name="display_name"
              defaultValue={client.display_name}
              required
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900">Email</label>
            <input
              name="email"
              type="email"
              defaultValue={client.email ?? ""}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900">Téléphone</label>
            <input
              name="phone"
              defaultValue={client.phone ?? ""}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900">WhatsApp</label>
            <input
              name="whatsapp"
              defaultValue={client.whatsapp ?? ""}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900">Ville</label>
            <input
              name="city"
              defaultValue={client.city ?? "Kolwezi"}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900">Province</label>
            <input
              name="province"
              defaultValue={client.province ?? "Lualaba"}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-900">Adresse</label>
          <input
            name="address"
            defaultValue={client.address ?? ""}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-900">Notes internes (invisibles pour le client)</label>
          <textarea
            name="internal_notes"
            rows={3}
            defaultValue={client.internal_notes ?? ""}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
        >
          Enregistrer les modifications
        </button>
      </form>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-navy-950">Compte portail & invitations</h2>
          <StatusBadge
            label={client.portal_status ?? "Sans compte"}
            tone={
              client.portal_status === "active"
                ? "success"
                : client.portal_status === "invited"
                ? "warning"
                : client.portal_status === "suspended" || client.portal_status === "revoked"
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
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-gold-500 px-4 py-2 text-xs font-semibold text-white hover:bg-gold-600 disabled:opacity-60"
          >
            Envoyer / Renvoyer une invitation
          </button>
        </form>

        {activationUrl && (
          <div className="rounded-xl border border-[#c1d8f2] bg-[#eff5fc] p-3 text-xs text-navy-950">
            <p className="font-semibold">Lien d&apos;activation individuel (expire dans 7 jours) :</p>
            <input
              readOnly
              value={activationUrl}
              onFocus={(e) => e.target.select()}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
            />
          </div>
        )}

        {client.user_id && (
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
            {client.portal_status !== "active" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAccess("active")}
                className="rounded-xl border border-[#b7dccb] bg-[#eef7f3] px-3 py-1.5 text-xs font-semibold text-[#1b6b4b]"
              >
                Réactiver l&apos;accès
              </button>
            )}
            {client.portal_status !== "suspended" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAccess("suspended")}
                className="rounded-xl border border-[#ebd0ab] bg-[#fdf5ea] px-3 py-1.5 text-xs font-semibold text-[#9a5b13]"
              >
                Suspendre l&apos;accès
              </button>
            )}
            {client.portal_status !== "revoked" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAccess("revoked")}
                className="rounded-xl border border-[#ecc1c1] bg-[#fdf0f0] px-3 py-1.5 text-xs font-semibold text-[#a12626]"
              >
                Révoquer l&apos;accès
              </button>
            )}
          </div>
        )}

        {invitations.length > 0 && (
          <div className="border-t border-slate-100 pt-3">
            <p className="mb-2 text-xs font-semibold text-slate-600">Historique des invitations</p>
            <div className="space-y-2">
              {invitations.map((inv) => (
                <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                  <div>
                    <span className="font-medium text-navy-950">{inv.email}</span>
                    <span className="ml-2 text-slate-500">Expire le {formatDateFr(inv.expires_at)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={inv.status}
                      tone={inv.status === "accepted" ? "success" : inv.status === "pending" ? "warning" : "neutral"}
                    />
                    {inv.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(inv.id)}
                        className="text-xs font-semibold text-[#a12626] hover:underline"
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
