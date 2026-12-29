"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { FeedbackBanner } from "@/components/private/ui";
import { LoadingButton } from "@/components/ui/loading";

const ERROR_MESSAGES: Record<string, string> = {
  compte_suspendu:
    "Votre accès a été temporairement suspendu ou révoqué. Veuillez contacter Me KABILA MUTEKE ARMEL.",
  role_invalide:
    "Votre compte ne dispose d'aucun rôle autorisé sur cette plateforme.",
  supabase_non_configure:
    "La connexion sécurisée n'est pas encore configurée sur cet environnement.",
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("erreur");
  const nextParam = searchParams.get("next");

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    errorParam ? ERROR_MESSAGES[errorParam] ?? "Accès refusé." : null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError("Identifiants incorrects ou compte non activé.");
        setLoading(false);
        return;
      }

      const resolveRes = await fetch("/api/auth/resolve-home", {
        method: "GET",
      });
      const resolved = (await resolveRes.json()) as {
        ok: boolean;
        redirectTo?: string;
        error?: string;
      };

      if (!resolveRes.ok || !resolved.ok || !resolved.redirectTo) {
        await supabase.auth.signOut();
        setError(
          resolved.error === "COMPTE_SUSPENDU"
            ? ERROR_MESSAGES.compte_suspendu
            : ERROR_MESSAGES.role_invalide
        );
        setLoading(false);
        return;
      }

      const target =
        nextParam && nextParam.startsWith(resolved.redirectTo)
          ? nextParam
          : resolved.redirectTo;

      router.push(target);
      router.refresh();
    } catch {
      setError(ERROR_MESSAGES.supabase_non_configure);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <FeedbackBanner tone="error" message={error} />}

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
            name="email"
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

      <div>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="password"
            className="block text-xs font-semibold uppercase tracking-wider text-navy-950"
          >
            Mot de passe
          </label>
          <Link
            href="/mot-de-passe-oublie"
            className="text-xs font-semibold text-gold-600 transition-colors hover:text-navy-950 hover:underline"
          >
            Mot de passe oublié ?
          </Link>
        </div>
        <div className="relative mt-1.5">
          <Lock
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-11 py-3 text-sm text-navy-950 placeholder:text-slate-400 transition-colors focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword
                ? "Masquer le mot de passe"
                : "Afficher le mot de passe"
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-950"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <LoadingButton
        type="submit"
        size="lg"
        loading={loading}
        loadingText="Connexion en cours..."
        leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
        className="w-full py-3.5 shadow-[0_8px_20px_rgba(43,108,176,0.22)]"
      >
        <span className="inline-flex items-center gap-1.5">
          <span>Se connecter</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </LoadingButton>
    </form>
  );
}
