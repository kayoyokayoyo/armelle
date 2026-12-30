"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Clock, Loader2, Search } from "lucide-react";

interface TrackingResult {
  referenceId: string;
  statusLabel: string;
  statusDescription: string;
  tone: "info" | "warning" | "success" | "neutral";
  domain: string | null;
  createdAt: string;
}

const TONE_STYLES: Record<TrackingResult["tone"], string> = {
  info: "border-[#C7DDF2] bg-[#EDF4FB] text-[#2E68A6]",
  warning: "border-[#F5D6A3] bg-[#FEF7EA] text-[#9A5B13]",
  success: "border-[#A7F3D0] bg-[#ECFDF5] text-[#0F7652]",
  neutral: "border-[#E4EAF1] bg-[#F4F7FA] text-[#4A5A6B]",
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
    <div className="rounded-2xl border border-border-subtle bg-white p-6 shadow-[0_14px_40px_rgba(18,33,38,0.07)] sm:p-7 lg:px-9 lg:py-7">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-action-100 text-action-500 sm:inline-flex"
          >
            <Search className="h-[18px] w-[18px] stroke-[1.8]" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-foreground sm:text-[1.4rem]">
              Suivre une demande
            </h2>
            <p className="mt-1 text-sm text-muted">
              Entrez votre numéro de référence pour vérifier l&apos;état d&apos;avancement.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto lg:min-w-[440px]"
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
            className={`h-[42px] min-h-[42px] w-full shrink-0 sm:flex-1 rounded-md border bg-surface px-4 text-sm text-foreground placeholder:text-stone-400 transition-colors focus:border-action-500 focus:bg-white focus:outline-none ${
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
                <span>Recherche...</span>
              </>
            ) : (
              <>
                <span>Vérifier</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>

      {error && (
        <div
          id="home-tracking-error"
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-error-border bg-error-bg px-4 py-3 text-sm text-error"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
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
            <span>Voir le détail</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
