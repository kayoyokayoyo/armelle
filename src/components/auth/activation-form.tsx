"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { FeedbackBanner, LoadingButton } from "@/components/private/ui";
import { playFeedbackSound } from "@/components/private/feedback-sound";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function ActivationForm({
  token,
  email,
}: {
  token: string;
  email?: string | null;
}) {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [redirectFallback, setRedirectFallback] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 10) {
      setError("Le mot de passe doit contenir au moins 10 caractères.");
      playFeedbackSound("error");
      return;
    }
    if (password !== confirm) {
      setError("Les deux mots de passe ne correspondent pas.");
      playFeedbackSound("error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        email?: string;
        message?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.message ?? "Activation impossible.");
        playFeedbackSound("error");
        setLoading(false);
        return;
      }

      const targetEmail = json.email || email;
      if (targetEmail) {
        try {
          const supabase = createSupabaseBrowserClient();
          const { error: signInErr } = await supabase.auth.signInWithPassword({
            email: targetEmail,
            password,
          });
          if (!signInErr) {
            playFeedbackSound("success");
            router.replace("/espace-client");
            router.refresh();
            return;
          }
        } catch {
          // Si la connexion auto échoue, on affiche le bouton vers /connexion
        }
      }

      playFeedbackSound("success");
      setRedirectFallback(true);
      setLoading(false);
    } catch {
      setError("Erreur réseau lors de l'activation.");
      playFeedbackSound("error");
      setLoading(false);
    }
  }

  if (redirectFallback) {
    return (
      <div className="space-y-4">
        <FeedbackBanner
          tone="success"
          message="Votre compte a été activé avec succès."
        />
        <Link
          href={
            email
              ? `/connexion?email=${encodeURIComponent(email)}`
              : "/connexion"
          }
          className="btn-primary w-full justify-center"
        >
          Accéder à mon espace client
        </Link>
      </div>
    );
  }

  const inputCls =
    "mt-1.5 min-h-[44px] w-full rounded-[var(--radius-md)] border border-border-subtle bg-white py-2.5 pr-10 pl-4 text-sm text-foreground placeholder:text-muted-soft transition-colors hover:border-border-strong focus:border-action-500 focus:outline-none focus:ring-2 focus:ring-action-500/15";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <FeedbackBanner tone="error" message={error} />}

      {email && (
        <div>
          <label
            htmlFor="activation-email"
            className="block text-xs font-medium text-muted"
          >
            Adresse email du compte
          </label>
          <div className="relative mt-1.5">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-soft"
              aria-hidden="true"
            />
            <input
              id="activation-email"
              type="email"
              value={email}
              readOnly
              tabIndex={-1}
              className="min-h-[44px] w-full cursor-not-allowed rounded-[var(--radius-md)] border border-border-subtle bg-surface py-2.5 pr-4 pl-10 text-sm font-medium text-foreground focus:outline-none"
            />
          </div>
        </div>
      )}

      <div>
        <label
          htmlFor="password"
          className="block text-xs font-medium text-foreground"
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
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword
                ? "Masquer le mot de passe"
                : "Afficher le mot de passe"
            }
            className="absolute top-1/2 right-2.5 mt-[3px] -translate-y-1/2 rounded-full p-1.5 text-muted-soft transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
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
          className="block text-xs font-medium text-foreground"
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
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((prev) => !prev)}
            aria-label={
              showConfirm
                ? "Masquer la confirmation"
                : "Afficher la confirmation"
            }
            className="absolute top-1/2 right-2.5 mt-[3px] -translate-y-1/2 rounded-full p-1.5 text-muted-soft transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
          >
            {showConfirm ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <LoadingButton
        type="submit"
        loading={loading}
        loadingText="Activation et connexion…"
        leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
        variant="primary"
        className="mt-2 w-full"
      >
        Activer et accéder à mon espace
      </LoadingButton>
    </form>
  );
}
