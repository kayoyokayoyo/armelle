"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Save } from "lucide-react";
import { createClientAction } from "@/app/espace-avocat/actions";
import {
  AppModal,
  FeedbackBanner,
  LoadingButton,
  SuccessModal,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/private/ui";

export function CreateClientForm({
  defaultOpen = false,
}: {
  defaultOpen?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(defaultOpen);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<{
    message: string;
    clientId?: string;
  } | null>(null);

  React.useEffect(() => {
    if (defaultOpen) {
      setOpen(true);
    }
  }, [defaultOpen]);

  function handleClose() {
    setOpen(false);
    if (defaultOpen) {
      router.replace("/espace-avocat/clients");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setLoading(true);
    setError(null);
    const res = await createClientAction(fd);
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    form.reset();
    setOpen(false);
    if (defaultOpen) {
      router.replace("/espace-avocat/clients");
    }
    setSuccess({ message: res.message, clientId: res.data?.id });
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
        <span>Nouveau client</span>
      </button>

      <AppModal
        open={open}
        onClose={handleClose}
        title="Nouvelle fiche client"
        description="Enregistrez les coordonnées du client. Les doublons sur l'email ou le téléphone sont automatiquement détectés."
        size="xl"
      >
        {error && (
          <div className="mb-4">
            <FeedbackBanner tone="error" message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="modal_client_type"
                className="mb-1.5 block text-xs font-semibold text-[#18293A]"
              >
                Type de client
              </label>
              <select
                id="modal_client_type"
                name="client_type"
                className={selectClass}
              >
                <option value="individual">Personne physique</option>
                <option value="company">Personne morale</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="modal_display_name"
                className="mb-1.5 block text-xs font-semibold text-[#18293A]"
              >
                Nom complet / Raison sociale *
              </label>
              <input
                id="modal_display_name"
                name="display_name"
                required
                placeholder="Ex. : Jean-Luc Mwamba ou Société ABC"
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="modal_email"
                className="mb-1.5 block text-xs font-semibold text-[#18293A]"
              >
                Email
              </label>
              <input
                id="modal_email"
                name="email"
                type="email"
                placeholder="client@exemple.com"
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="modal_phone"
                className="mb-1.5 block text-xs font-semibold text-[#18293A]"
              >
                Téléphone
              </label>
              <input
                id="modal_phone"
                name="phone"
                placeholder="+243 ..."
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="modal_whatsapp"
                className="mb-1.5 block text-xs font-semibold text-[#18293A]"
              >
                WhatsApp
              </label>
              <input
                id="modal_whatsapp"
                name="whatsapp"
                placeholder="+243 ..."
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="modal_city"
                className="mb-1.5 block text-xs font-semibold text-[#18293A]"
              >
                Ville
              </label>
              <input
                id="modal_city"
                name="city"
                defaultValue="Kolwezi"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="modal_address"
              className="mb-1.5 block text-xs font-semibold text-[#18293A]"
            >
              Adresse physique
            </label>
            <input
              id="modal_address"
              name="address"
              placeholder="Avenue, quartier, commune…"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="modal_internal_notes"
              className="mb-1.5 block text-xs font-semibold text-[#18293A]"
            >
              Notes internes
            </label>
            <textarea
              id="modal_internal_notes"
              name="internal_notes"
              rows={3}
              placeholder="Informations visibles uniquement par l'avocat…"
              className={textareaClass}
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-[#E4EAF1] pt-4 sm:flex-row sm:justify-end">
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
              loadingText="Enregistrement…"
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
              className="btn-primary"
            >
              Créer la fiche client
            </LoadingButton>
          </div>
        </form>
      </AppModal>

      <SuccessModal
        open={Boolean(success)}
        onClose={() => setSuccess(null)}
        title="Client créé avec succès"
        message={success?.message ?? "La fiche client a bien été enregistrée."}
        confirmLabel={success?.clientId ? "Voir la fiche" : "Fermer"}
        onConfirm={() => {
          const id = success?.clientId;
          setSuccess(null);
          if (id) router.push(`/espace-avocat/clients/${id}`);
        }}
        secondaryLabel={success?.clientId ? "Rester sur la liste" : undefined}
        onSecondary={() => setSuccess(null)}
      />
    </div>
  );
}
