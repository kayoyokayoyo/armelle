"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LookupResult {
  referenceId: string;
  status: string;
  statusLabel: string;
  statusDescription: string;
  tone: "info" | "warning" | "success" | "neutral";
  domain: string | null;
  requestType: string | null;
  preferredMode: string | null;
  createdAt: string;
}

const MODE_LABELS: Record<string, string> = {
  in_person: "En présentiel",
  phone: "Par téléphone",
  whatsapp: "Par WhatsApp",
  email: "Par email",
  tbd: "À convenir",
};

const TONE_STYLES: Record<LookupResult["tone"], string> = {
  info: "border-info-border bg-info-bg text-info",
  warning: "border-warning-border bg-warning-bg text-warning",
  success: "border-success-border bg-success-bg text-success",
  neutral: "border-stone-200 bg-ivory-100 text-stone-700",
};

const PROGRESS_STEPS = [
  { key: "received", label: "Reçue" },
  { key: "review", label: "En examen" },
  { key: "done", label: "Traitée" },
] as const;

function getStepIndex(status: string): number {
  if (["new"].includes(status)) return 0;
  if (["in_review", "reviewing"].includes(status)) return 1;
  return 2;
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ConsultationStatusLookup({
  initialRef = "",
}: {
  initialRef?: string;
}) {
  const [refInput, setRefInput] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCopyReference(refCode: string) {
    try {
      await navigator.clipboard.writeText(refCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  async function lookup(code: string) {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      setError("Veuillez saisir votre numéro de référence.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(
        `/api/consultation/status?ref=${encodeURIComponent(cleaned)}`
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.message || "Référence introuvable.");
        return;
      }
      setResult(data.request as LookupResult);
    } catch {
      setError("Connexion impossible. Veuillez réessayer dans un instant.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialRef.trim()) {
      void lookup(initialRef);
    }
  }, [initialRef]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void lookup(refInput);
  }

  const activeStep = result ? getStepIndex(result.status) : -1;

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-2.5">
        <label
          htmlFor="reference-code"
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-stone-500"
        >
          Numéro de référence
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              id="reference-code"
              type="text"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value.toUpperCase())}
              placeholder="Ex. : CST-2026-AB12"
              autoComplete="off"
              spellCheck={false}
              className="min-h-[44px] w-full rounded-[14px] border border-[#E4EAF1] bg-[#F4F7FA] pr-4 pl-10 font-mono text-sm font-semibold tracking-wider text-[#18293A] placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-[#8594A6] transition-colors hover:border-[#CFD9E4] focus:border-[#2E68A6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2E68A6]/15"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full shrink-0 sm:w-auto"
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
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-sm border border-error-border bg-error-bg px-4 py-3.5 text-sm text-error"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div
          role="status"
          className="overflow-hidden rounded-[20px] border border-[#E4EAF1] bg-white shadow-[0_2px_12px_rgba(18,33,38,0.05)]"
        >
          {/* En-tête */}
          <div className="flex flex-col gap-3 border-b border-[#E4EAF1] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                Référence
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <p className="font-mono text-lg font-bold tracking-[0.05em] text-[#18293A] sm:text-xl">
                  {result.referenceId}
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopyReference(result.referenceId)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E4EAF1] bg-[#F4F7FA] px-3 text-xs font-medium text-[#4A5A6B] transition-colors hover:border-[#C7DDF2] hover:bg-[#EDF4FB] hover:text-[#2E68A6] cursor-pointer"
                  aria-label="Copier le numéro de référence"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                      <span className="text-success">Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <span
              className={cn(
                "inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                TONE_STYLES[result.tone]
              )}
            >
              {result.tone === "success" ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {result.statusLabel}
            </span>
          </div>

          {/* Progression */}
          <div className="border-b border-[#E4EAF1] bg-[#F4F7FA]/80 px-5 py-5 sm:px-6">
            <ol className="grid grid-cols-3 gap-3">
              {PROGRESS_STEPS.map((step, index) => {
                const reached = index <= activeStep;
                return (
                  <li key={step.key} className="flex flex-col gap-2">
                    <div
                      className={cn(
                        "h-1.5 w-full rounded-full transition-colors",
                        reached ? "bg-[#2E68A6]" : "bg-[#E4EAF1]"
                      )}
                    />
                    <span
                      className={cn(
                        "text-xs font-semibold",
                        reached ? "text-[#18293A]" : "text-[#8594A6]"
                      )}
                    >
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 text-sm leading-relaxed text-[#4A5A6B]">
              {result.statusDescription}
            </p>
          </div>

          {/* Détails */}
          <dl className="divide-y divide-stone-200 px-6">
            {result.domain && (
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Domaine
                </dt>
                <dd className="text-sm font-semibold text-navy-950">
                  {result.domain}
                </dd>
              </div>
            )}
            {result.requestType && (
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Nature
                </dt>
                <dd className="text-sm font-semibold text-navy-950">
                  {result.requestType}
                </dd>
              </div>
            )}
            {result.preferredMode && (
              <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Mode souhaité
                </dt>
                <dd className="text-sm font-semibold text-navy-950">
                  {MODE_LABELS[result.preferredMode] ?? result.preferredMode}
                </dd>
              </div>
            )}
            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Enregistrée le
              </dt>
              <dd className="text-sm font-semibold text-navy-950">
                {formatDate(result.createdAt)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 px-6 py-4">
            <Link
              href="/contact"
              className="text-sm font-semibold text-gold-600 transition-colors hover:text-navy-950"
            >
              Contacter le cabinet →
            </Link>
            <Link
              href="/"
              className="text-sm font-medium text-stone-500 transition-colors hover:text-navy-950"
            >
              Accueil
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
