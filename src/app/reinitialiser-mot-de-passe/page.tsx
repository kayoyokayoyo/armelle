"use client";

import * as React from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { FeedbackBanner } from "@/components/private/ui";

export default function ReinitialiserMotDePassePage() {
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 10) {
      setError("Le mot de passe doit contenir au moins 10 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
      } else {
        setMessage("Votre mot de passe a été mis à jour avec succès.");
      }
    } catch {
      setError("Service d'authentification non configuré.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory-100 px-4 py-12">
      <div className="w-full max-w-md rounded-[4px] border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-navy-950 text-center">
          Nouveau mot de passe
        </h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && <FeedbackBanner tone="error" message={error} />}
          {message && (
            <>
              <FeedbackBanner tone="success" message={message} />
              <Link
                href="/connexion"
                className="flex w-full items-center justify-center rounded-[4px] bg-gold-500 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Se connecter
              </Link>
            </>
          )}
          {!message && (
            <>
              <div>
                <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-[0.08em] text-navy-900">
                  Nouveau mot de passe
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-[4px] border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="confirm" className="block text-xs font-semibold uppercase tracking-[0.08em] text-navy-900">
                  Confirmer
                </label>
                <input
                  id="confirm"
                  type="password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="mt-1.5 w-full rounded-[4px] border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-[4px] bg-gold-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gold-600 disabled:opacity-60"
              >
                {loading ? "Mise à jour..." : "Enregistrer le mot de passe"}
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
