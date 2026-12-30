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
  info: "border-[#CCD9EC] bg-[#EDF3FA] text-[#204A87]",
  warning: "border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]",
  success: "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]",
  neutral: "border-[#E3E8F0] bg-[#F6F8FB] text-[#5B677B]",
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
    <div className="rounded-xl border border-[#E3E8F0] bg-white p-6 shadow-[0_12px_36px_rgba(14,30,56,0.06)] sm:p-7 lg:px-9 lg:py-7">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F6F8FB] text-[#0E1E38] sm:inline-flex"
          >
            <Search className="h-[18px] w-[18px] stroke-[1.8]" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0E1E38] sm:text-[1.4rem]">
              Suivre une demande
            </h2>
            <p className="mt-1 text-sm text-[#5B677B]">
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
            className={`min-h-[46px] flex-1 rounded-lg border bg-[#F6F8FB] px-4 text-[0.9375rem] text-[#112036] placeholder:text-[#8E9BAE] transition-colors focus:border-[#204A87] focus:bg-white focus:outline-none ${
              error ? "border-[#B42318]" : "border-[#E3E8F0]"
            }`}
          />
          <button
            type="submit"
            disabled={loading}
            className="btn-brand min-h-[46px] w-full shrink-0 px-6 sm:w-auto"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Recherche...</span>
              </>
            ) : (
              <>
                <span>Vérifier</span>
                <ArrowRight className="h-4 w-4 text-[#C5A467]" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>

      {error && (
        <div
          id="home-tracking-error"
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#FECDCA] bg-[#FEE4E2] px-4 py-3 text-sm text-[#B42318]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex flex-col gap-3 rounded-lg border border-[#E3E8F0] bg-[#F6F8FB] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-sm font-bold text-[#0E1E38]">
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
            <p className="text-sm text-[#5B677B]">{result.statusDescription}</p>
            {result.domain && (
              <p className="text-xs font-medium text-[#334155]">
                Domaine : {result.domain}
              </p>
            )}
          </div>
          <Link
            href={`/suivi?ref=${encodeURIComponent(result.referenceId)}`}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-sm font-semibold text-[#204A87] transition-colors hover:text-[#0E1E38]"
          >
            <span>Voir le détail</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
