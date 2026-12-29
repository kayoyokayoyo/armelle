"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Send } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { FeedbackBanner } from "@/components/private/ui";
import { LoadingButton } from "@/components/ui/loading";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function MotDePasseOubliePage() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/reinitialiser-mot-de-passe`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo }
      );
      if (resetError) {
        setError(resetError.message);
      } else {
        setMessage(
          "Si cette adresse est associée à un compte actif, un email de réinitialisation vient d'être envoyé."
        );
      }
    } catch {
      setError("Service d'authentification non configuré.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Récupération"
      title="Mot de passe oublié"
      description="Saisissez l'adresse email associée à votre compte pour recevoir un lien sécurisé de réinitialisation."
      footer={
        <div className="text-center">
          <Link
            href="/connexion"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-600 transition-colors hover:text-navy-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retour à la connexion</span>
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <FeedbackBanner tone="error" message={error} />}
        {message && <FeedbackBanner tone="success" message={message} />}

        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-wider text-navy-950"
          >
            Adresse email
          </label>
          <div className="relative mt-1.5">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@exemple.com"
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-sm text-navy-950 placeholder:text-slate-400 transition-colors focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
            />
          </div>
        </div>

        <LoadingButton
          type="submit"
          size="lg"
          loading={loading}
          loadingText="Envoi en cours..."
          leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
          className="w-full py-3.5 shadow-[0_8px_20px_rgba(43,108,176,0.22)]"
        >
          Envoyer le lien de réinitialisation
        </LoadingButton>
      </form>
    </AuthShell>
  );
}
