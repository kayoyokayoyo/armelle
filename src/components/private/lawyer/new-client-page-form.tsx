"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { createClientAction } from "@/app/espace-avocat/actions";
import {
  FeedbackBanner,
  LoadingButton,
  PageHeader,
  Panel,
  SuccessModal,
} from "@/components/private/ui";

export function NewClientPageForm() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<{
    message: string;
    clientId?: string;
  } | null>(null);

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
    setSuccess({ message: res.message, clientId: res.data?.id });
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Clients"
        title="Nouvelle fiche client"
        description="Enregistrez les coordonnées du client. Les doublons sur l'email ou le téléphone sont automatiquement détectés."
        actions={
          <Link
            href="/espace-avocat/clients"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-navy-950 transition-colors hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retour à la liste</span>
          </Link>
        }
      />

      <Panel
        title="Informations générales"
        description="Les champs marqués d'un astérisque (*) sont obligatoires."
      >
        {error && (
          <div className="mb-5">
            <FeedbackBanner tone="error" message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="client_type"
                className="block text-xs font-semibold uppercase tracking-wider text-navy-950"
              >
                Type de client
              </label>
              <select
                id="client_type"
                name="client_type"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              >
                <option value="individual">Personne physique</option>
                <option value="company">Personne morale</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="display_name"
                className="block text-xs font-semibold uppercase tracking-wider text-navy-950"
              >
                Nom complet / Raison sociale *
              </label>
              <input
                id="display_name"
                name="display_name"
                required
                placeholder="Ex. : Jean-Luc Mwamba ou Société ABC"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-navy-950"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="client@exemple.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>
            <div>
              <label
                htmlFor="phone"
                className="block text-xs font-semibold uppercase tracking-wider text-navy-950"
              >
                Téléphone
              </label>
              <input
                id="phone"
                name="phone"
                placeholder="+243 ..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>
            <div>
              <label
                htmlFor="whatsapp"
                className="block text-xs font-semibold uppercase tracking-wider text-navy-950"
              >
                WhatsApp
              </label>
              <input
                id="whatsapp"
                name="whatsapp"
                placeholder="+243 ..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>
            <div>
              <label
                htmlFor="city"
                className="block text-xs font-semibold uppercase tracking-wider text-navy-950"
              >
                Ville
              </label>
              <input
                id="city"
                name="city"
                defaultValue="Kolwezi"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="address"
              className="block text-xs font-semibold uppercase tracking-wider text-navy-950"
            >
              Adresse physique
            </label>
            <input
              id="address"
              name="address"
              placeholder="Avenue, quartier, commune…"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
            />
          </div>

          <div>
            <label
              htmlFor="internal_notes"
              className="block text-xs font-semibold uppercase tracking-wider text-navy-950"
            >
              Notes internes
            </label>
            <textarea
              id="internal_notes"
              name="internal_notes"
              rows={3}
              placeholder="Informations visibles uniquement par l'avocat…"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <Link
              href="/espace-avocat/clients"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-950 transition-colors hover:bg-slate-50"
            >
              Annuler
            </Link>
            <LoadingButton
              type="submit"
              loading={loading}
              loadingText="Enregistrement..."
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
            >
              Créer la fiche client
            </LoadingButton>
          </div>
        </form>
      </Panel>

      <SuccessModal
        open={Boolean(success)}
        onClose={() => setSuccess(null)}
        title="Client créé avec succès"
        message={success?.message ?? "La fiche client a bien été enregistrée."}
        confirmLabel={success?.clientId ? "Voir la fiche" : "Retour à la liste"}
        onConfirm={() => {
          const id = success?.clientId;
          setSuccess(null);
          if (id) {
            router.push(`/espace-avocat/clients/${id}`);
          } else {
            router.push("/espace-avocat/clients");
          }
        }}
        secondaryLabel="Retour à la liste"
        onSecondary={() => {
          setSuccess(null);
          router.push("/espace-avocat/clients");
        }}
      />
    </div>
  );
}
