"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createCaseAction } from "@/app/espace-avocat/actions";
import {
  AppModal,
  FeedbackBanner,
  LoadingButton,
  SuccessModal,
} from "@/components/private/ui";

export function CreateCaseForm({
  clients,
  domains,
  caseTypes,
}: {
  clients: Array<{ id: string; display_name: string }>;
  domains: Array<{ id: string; name: string }>;
  caseTypes: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<{
    message: string;
    caseId?: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setLoading(true);
    setError(null);
    const res = await createCaseAction(fd);
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    form.reset();
    setOpen(false);
    setSuccess({ message: res.message, caseId: res.data?.id });
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-gold-600"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Nouveau dossier</span>
      </button>

      <AppModal
        open={open}
        onClose={() => setOpen(false)}
        title="Ouvrir un nouveau dossier"
        description="Rattachez le dossier à un client et définissez ses paramètres initiaux."
        size="xl"
      >
        {error && (
          <div className="mb-4">
            <FeedbackBanner tone="error" message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-navy-900">
                Client *
              </label>
              <select
                name="client_id"
                required
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              >
                <option value="">Sélectionner un client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.display_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-navy-900">
                Intitulé du dossier *
              </label>
              <input
                name="title"
                required
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Domaine juridique
              </label>
              <select
                name="domain_id"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              >
                <option value="">Non précisé</option>
                {domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Type de prestation
              </label>
              <select
                name="case_type_id"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              >
                <option value="">Non précisé</option>
                {caseTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Juridiction
              </label>
              <input
                name="jurisdiction"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Numéro de rôle
              </label>
              <input
                name="role_number"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Priorité
              </label>
              <select
                name="priority"
                defaultValue="normal"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              >
                <option value="low">Faible</option>
                <option value="normal">Normale</option>
                <option value="high">Élevée</option>
                <option value="urgent">Urgente</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Prochaine action
              </label>
              <input
                name="next_action"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Description interne
            </label>
            <textarea
              name="description"
              rows={3}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Résumé visible par le client
            </label>
            <textarea
              name="client_summary"
              rows={2}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
            />
          </div>
          <label className="flex items-center gap-2.5 text-xs text-slate-700">
            <input
              type="checkbox"
              name="is_visible_to_client"
              defaultChecked
              className="rounded border-slate-300"
            />
            Rendre ce dossier visible dans l&apos;espace client (uniquement les
            informations autorisées)
          </label>
          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-navy-950 hover:bg-slate-50"
            >
              Annuler
            </button>
            <LoadingButton
              type="submit"
              size="sm"
              loading={loading}
              loadingText="Création..."
            >
              Créer le dossier
            </LoadingButton>
          </div>
        </form>
      </AppModal>

      <SuccessModal
        open={Boolean(success)}
        onClose={() => setSuccess(null)}
        title="Dossier créé avec succès"
        message={
          success?.message ?? "Le dossier juridique a bien été ouvert."
        }
        confirmLabel={success?.caseId ? "Ouvrir le dossier" : "Fermer"}
        onConfirm={() => {
          const id = success?.caseId;
          setSuccess(null);
          if (id) router.push(`/espace-avocat/dossiers/${id}`);
        }}
        secondaryLabel={success?.caseId ? "Rester sur la liste" : undefined}
        onSecondary={() => setSuccess(null)}
      />
    </div>
  );
}
