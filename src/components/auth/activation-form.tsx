"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { FeedbackBanner } from "@/components/private/ui";

export function ActivationForm({
  token,
  email,
}: {
  token: string;
  email?: string | null;
}) {
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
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
        body: JSON.stringify({ token, password }),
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
          href={
            email
              ? `/connexion?email=${encodeURIComponent(email)}`
              : "/connexion"
          }
          className="flex w-full items-center justify-center rounded-sm bg-gold-500 px-4 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-gold-600"
        >
          Accéder à la connexion
        </Link>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-sm border border-stone-300 bg-ivory-50 py-2.5 pr-10 pl-3.5 text-sm text-navy-950 placeholder:text-stone-400 focus:border-gold-500 focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <FeedbackBanner tone="error" message={error} />}

      {email && (
        <div>
          <label
            htmlFor="activation-email"
            className="block text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-stone-500"
          >
            Adresse email du compte
          </label>
          <div className="relative mt-1.5">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              id="activation-email"
              type="email"
              value={email}
              readOnly
              tabIndex={-1}
              className="w-full cursor-not-allowed rounded-sm border border-stone-200 bg-ivory-100 py-2.5 pr-3.5 pl-10 text-sm font-medium text-navy-950 focus:outline-none"
            />
          </div>
        </div>
      )}

      <div>
        <label
          htmlFor="password"
          className="block text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-navy-900"
        >
          Mot de passe (min. 10 caractères)
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword
                ? "Masquer le mot de passe"
                : "Afficher le mot de passe"
            }
            className="absolute top-1/2 right-2.5 mt-[3px] -translate-y-1/2 rounded-sm p-1 text-stone-400 transition-colors hover:text-navy-950"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="confirm"
          className="block text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-navy-900"
        >
          Confirmer le mot de passe
        </label>
        <div className="relative">
          <input
            id="confirm"
            type={showConfirm ? "text" : "password"}
            required
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••••"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((prev) => !prev)}
            aria-label={
              showConfirm
                ? "Masquer la confirmation"
                : "Afficher la confirmation"
            }
            className="absolute top-1/2 right-2.5 mt-[3px] -translate-y-1/2 rounded-sm p-1 text-stone-400 transition-colors hover:text-navy-950"
          >
            {showConfirm ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-gold-500 px-4 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-gold-600 disabled:opacity-60"
      >
        <Lock className="h-4 w-4" aria-hidden="true" />
        <span>
          {loading ? "Activation en cours…" : "Activer mon espace client"}
        </span>
      </button>
    </form>
  );
}
