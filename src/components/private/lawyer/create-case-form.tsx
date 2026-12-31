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
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/private/ui";

export function CreateCaseForm({
  clients,
  domains,
  caseTypes,
  defaultOpen = false,
}: {
  clients: Array<{ id: string; display_name: string }>;
  domains: Array<{ id: string; name: string }>;
  caseTypes: Array<{ id: string; name: string }>;
  defaultOpen?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(defaultOpen);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<{
    message: string;
    caseId?: string;
  } | null>(null);

  React.useEffect(() => {
    if (defaultOpen) {
      setOpen(true);
    }
  }, [defaultOpen]);

  function handleClose() {
    setOpen(false);
    if (defaultOpen) {
      router.replace("/espace-avocat/dossiers");
    }
  }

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
    if (defaultOpen) {
      router.replace("/espace-avocat/dossiers");
    }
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
        className="btn-primary"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>Nouveau dossier</span>
      </button>

      <AppModal
        open={open}
        onClose={handleClose}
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
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Intitulé du dossier *
              </label>
              <input name="title" required className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Domaine juridique
              </label>
              <select name="domain_id" className={selectClass}>
                <option value="">Non précisé</option>
                {domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Type de prestation
              </label>
              <select name="case_type_id" className={selectClass}>
                <option value="">Non précisé</option>
                {caseTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Juridiction
              </label>
              <input name="jurisdiction" className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Numéro de rôle
              </label>
              <input name="role_number" className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Priorité
              </label>
              <select
                name="priority"
                defaultValue="normal"
                className={selectClass}
              >
                <option value="low">Faible</option>
                <option value="normal">Normale</option>
                <option value="high">Élevée</option>
                <option value="urgent">Urgente</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Prochaine action
              </label>
              <input name="next_action" className={inputClass} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Description interne
            </label>
            <textarea name="description" rows={3} className={textareaClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Résumé visible par le client
            </label>
            <textarea
              name="client_summary"
              rows={2}
              className={textareaClass}
            />
          </div>
          <label className="flex items-center gap-2.5 text-xs text-muted">
            <input
              type="checkbox"
              name="is_visible_to_client"
              defaultChecked
              className="h-4 w-4 rounded border-border-strong text-action-500 focus:ring-action-500"
            />
            Rendre ce dossier visible dans l&apos;espace client (informations
            autorisées uniquement)
          </label>
          <div className="flex justify-end gap-2.5 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="btn-secondary"
            >
              Annuler
            </button>
            <LoadingButton
              type="submit"
              loading={loading}
              loadingText="Création…"
              className="btn-primary"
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
