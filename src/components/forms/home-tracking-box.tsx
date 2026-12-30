"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Clock, Loader2 } from "lucide-react";

interface TrackingResult {
  referenceId: string;
  statusLabel: string;
  statusDescription: string;
  tone: "info" | "warning" | "success" | "neutral";
  domain: string | null;
  createdAt: string;
}

const TONE_STYLES: Record<TrackingResult["tone"], string> = {
  info: "border-info-border bg-info-bg text-info",
  warning: "border-warning-border bg-warning-bg text-warning",
  success: "border-success-border bg-success-bg text-success",
  neutral: "border-border-subtle bg-surface text-muted",
};

export function HomeTrackingBox() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackingResult | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (normalized.length < 4) {
      setResult(null);
      setError("Veuillez saisir un numéro de référence valide (au moins 4 caractères).");
      return;
    }

    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const response = await fetch(
        `/api/consultation/status?ref=${encodeURIComponent(normalized)}`
      );
      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        request?: TrackingResult;
      };

      if (!response.ok || !data.ok || !data.request) {
        setError(
          data.message || "Aucune demande ne correspond à ce numéro de suivi."
        );
        return;
      }

      setResult(data.request);
    } catch {
      setError("Impossible de vérifier ce numéro pour le moment. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[920px] rounded-2xl bg-surface-tint px-6 py-12 text-center sm:px-10 md:py-14">
      <h2 className="font-display text-2xl font-bold text-foreground sm:text-[1.75rem]">
        Suivre une demande
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        Entrez votre numéro de référence pour consulter l&apos;état d&apos;avancement de votre dossier.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-7 flex w-full max-w-lg flex-col gap-2.5 sm:flex-row"
        noValidate
      >
        <label htmlFor="home-tracking-code" className="sr-only">
          Numéro de suivi
        </label>
        <input
          id="home-tracking-code"
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Référence (ex. KMA-2026-0001)"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "home-tracking-error" : undefined}
          className={`h-[42px] flex-1 rounded-md border bg-white px-4 text-sm text-foreground placeholder:text-stone-400 transition-colors focus:border-action-500 focus:outline-none ${
            error ? "border-error" : "border-border-strong"
          }`}
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Recherche…</span>
            </>
          ) : (
            <span>Vérifier</span>
          )}
        </button>
      </form>

      {error && (
        <div
          id="home-tracking-error"
          role="alert"
          className="mx-auto mt-4 flex max-w-lg items-start gap-2.5 rounded-lg border border-error-border bg-error-bg px-4 py-3 text-left text-sm text-error"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div
          role="status"
          aria-live="polite"
          className="mx-auto mt-6 flex max-w-lg flex-col gap-3 rounded-xl border border-border-subtle bg-white p-4 text-left shadow-[0_2px_10px_rgba(18,33,38,0.04)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-foreground">
                {result.referenceId}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_STYLES[result.tone]}`}
              >
                {result.tone === "success" ? (
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Clock className="h-3 w-3" aria-hidden="true" />
                )}
                {result.statusLabel}
              </span>
            </div>
            <p className="text-sm text-muted">{result.statusDescription}</p>
            {result.domain && (
              <p className="text-xs font-medium text-muted-soft">
                Domaine : {result.domain}
              </p>
            )}
          </div>
          <Link
            href={`/suivi?ref=${encodeURIComponent(result.referenceId)}`}
            className="link-arrow shrink-0"
          >
            <span>Détail</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
