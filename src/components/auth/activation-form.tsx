"use client";

import * as React from "react";
import Link from "next/link";
import { FeedbackBanner } from "@/components/private/ui";

export function ActivationForm({ token }: { token: string }) {
  const [fullName, setFullName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 10) {
      setError("Le mot de passe doit contenir au moins 10 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password,
          fullName: fullName.trim() || undefined,
        }),
      });
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setError(json.message ?? "Activation impossible.");
      } else {
        setSuccess(json.message ?? "Compte activé avec succès.");
      }
    } catch {
      setError("Erreur réseau lors de l'activation.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="space-y-4">
        <FeedbackBanner tone="success" message={success} />
        <Link
          href="/connexion"
          className="flex w-full items-center justify-center rounded-[4px] bg-gold-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gold-600"
        >
          Accéder à la connexion
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <FeedbackBanner tone="error" message={error} />}
      <div>
        <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-[0.08em] text-navy-900">
          Nom complet (optionnel)
        </label>
        <input
          id="fullName"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="mt-1.5 w-full rounded-[4px] border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-[0.08em] text-navy-900">
          Choisir un mot de passe (min. 10 caractères)
        </label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1.5 w-full rounded-[4px] border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="confirm" className="block text-xs font-semibold uppercase tracking-[0.08em] text-navy-900">
          Confirmer le mot de passe
        </label>
        <input
          id="confirm"
          type="password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="mt-1.5 w-full rounded-[4px] border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-[4px] bg-gold-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gold-600 disabled:opacity-60"
      >
        {loading ? "Activation en cours..." : "Activer mon espace client"}
      </button>
    </form>
  );
}
