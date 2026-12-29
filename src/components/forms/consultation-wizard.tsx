"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { getAllExpertises } from "@/content/expertises";
import {
  AVAILABILITY_OPTIONS,
  CONSULTATION_TYPES,
  CONTACT_PREFERENCES,
  consultationFormSchema,
} from "@/schemas/forms";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "kabila_consultation_draft_v1";

const STEPS = [
  { id: 1, label: "Identification" },
  { id: 2, label: "Besoin juridique" },
  { id: 3, label: "Préférences" },
  { id: 4, label: "Confirmation" },
] as const;

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "delivered"; referenceId: string; message: string }
  | { kind: "not_configured"; message: string }
  | { kind: "error"; message: string };

interface DraftState {
  fullName: string;
  email: string;
  phone: string;
  domain: string;
  requestType: string;
  situationSummary: string;
  preferredContact: string;
  availability: string;
  consent: boolean;
}

const DEFAULT_DRAFT: DraftState = {
  fullName: "",
  email: "",
  phone: "",
  domain: "",
  requestType: CONSULTATION_TYPES[0],
  situationSummary: "",
  preferredContact: CONTACT_PREFERENCES[0],
  availability: AVAILABILITY_OPTIONS[3],
  consent: false,
};

interface ConsultationWizardProps {
  initialDomain?: string;
}

export function ConsultationWizard({ initialDomain }: ConsultationWizardProps) {
  const expertises = getAllExpertises();
  const domainOptions = [
    ...expertises.map((item) => item.title),
    "Autre demande / à préciser",
  ];

  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<DraftState>({
    ...DEFAULT_DRAFT,
    domain: initialDomain || domainOptions[0],
  });
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ kind: "idle" });
  const [copiedRef, setCopiedRef] = useState(false);

  // Restore draft temporarily from sessionStorage
  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DraftState>;
        setDraft((prev) => ({
          ...prev,
          ...parsed,
          domain: initialDomain || parsed.domain || prev.domain,
          consent: false,
        }));
      }
    } catch {
      // ignore storage errors
    }
  }, [initialDomain]);

  useEffect(() => {
    if (submitState.kind === "delivered") return;
    try {
      const { consent: _omit, ...persistable } = draft;
      void _omit;
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // ignore storage errors
    }
  }, [draft, submitState.kind]);

  function updateField<K extends keyof DraftState>(key: K, value: DraftState[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function validateStep(currentStep: number): boolean {
    const nextErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (draft.fullName.trim().length < 2) {
        nextErrors.fullName = "Veuillez renseigner votre nom complet.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
        nextErrors.email = "Veuillez saisir une adresse email valide.";
      }
      if (draft.phone.trim().length < 6) {
        nextErrors.phone = "Veuillez renseigner un numéro de téléphone joignable.";
      }
    }

    if (currentStep === 2) {
      if (draft.domain.trim().length < 2) {
        nextErrors.domain = "Veuillez sélectionner le périmètre concerné.";
      }
      if (draft.requestType.trim().length < 2) {
        nextErrors.requestType = "Veuillez préciser la nature de la demande.";
      }
      if (draft.situationSummary.trim().length < 25) {
        nextErrors.situationSummary =
          "Merci de décrire brièvement votre situation (au moins 25 caractères).";
      }
    }

    if (currentStep === 3) {
      if (!draft.preferredContact.trim()) {
        nextErrors.preferredContact = "Veuillez choisir un moyen de contact.";
      }
      if (!draft.availability.trim()) {
        nextErrors.availability = "Veuillez indiquer une préférence horaire.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleNext() {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  }

  function handleBack() {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = consultationFormSchema.safeParse({
      ...draft,
      consent: draft.consent as true,
      website,
    });

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      const mapped: Record<string, string> = {};
      for (const [key, list] of Object.entries(flat)) {
        if (list && list[0]) mapped[key] = list[0];
      }
      setErrors(mapped);
      setSubmitState({
        kind: "error",
        message: "Veuillez vérifier les informations requises avant de confirmer.",
      });
      return;
    }

    setSubmitState({ kind: "submitting" });

    try {
      const response = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json();

      if (response.ok && data.delivered) {
        try {
          window.sessionStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
        setSubmitState({
          kind: "delivered",
          referenceId: data.referenceId,
          message: data.message,
        });
        return;
      }

      if (data.code === "NOT_CONFIGURED") {
        setSubmitState({
          kind: "not_configured",
          message: data.message,
        });
        return;
      }

      setSubmitState({
        kind: "error",
        message: data.message || "Une erreur est survenue lors de l'envoi.",
      });
    } catch {
      setSubmitState({
        kind: "error",
        message:
          "Connexion impossible avec le serveur. Aucune demande n'a été envoyée.",
      });
    }
  }

  if (submitState.kind === "delivered") {
    const handleCopyRef = async () => {
      const value = submitState.referenceId;
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        try {
          const textarea = document.createElement("textarea");
          textarea.value = value;
          textarea.setAttribute("readonly", "");
          textarea.style.position = "fixed";
          textarea.style.top = "-9999px";
          textarea.style.left = "-9999px";
          document.body.appendChild(textarea);
          textarea.focus();
          textarea.select();
          copied = document.execCommand("copy");
          document.body.removeChild(textarea);
        } catch {
          copied = false;
        }
      }

      if (copied) {
        setCopiedRef(true);
        window.setTimeout(() => setCopiedRef(false), 2000);
      }
    };

    return (
      <div
        role="status"
        className="mx-auto flex max-w-lg flex-col items-center py-10 text-center sm:py-14"
      >
        <CheckCircle2
          className="h-12 w-12 text-success"
          strokeWidth={1.6}
          aria-hidden="true"
        />

        <h2 className="mt-5 font-display text-2xl sm:text-3xl font-bold text-navy-950">
          Demande enregistrée
        </h2>

        <p className="mt-2.5 text-sm sm:text-base text-stone-600">
          Conservez ce code pour suivre l&apos;avancement de votre demande.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <span className="select-all font-mono text-2xl sm:text-3xl font-bold tracking-[0.1em] text-navy-950">
            {submitState.referenceId}
          </span>
          <button
            type="button"
            onClick={handleCopyRef}
            className="inline-flex items-center gap-1.5 rounded-sm border border-stone-300 bg-ivory-50 px-3 py-1.5 text-xs font-semibold text-navy-950 transition-colors hover:border-gold-500 hover:text-gold-600"
          >
            {copiedRef ? (
              <>
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                <span>Copié</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copier</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            href={`/suivi?ref=${encodeURIComponent(submitState.referenceId)}`}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-gold-500 px-5 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-gold-600"
          >
            <span>Suivre ma demande</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-sm border border-stone-300 bg-ivory-50 px-5 py-2.5 text-sm font-semibold text-navy-950 transition-colors hover:border-navy-950"
          >
            Accueil
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-2 w-full border border-navy-950/18 bg-white px-4 py-3 text-sm text-navy-950 placeholder:text-stone-400 focus:border-navy-950 focus:outline-none";

  return (
    <div>
      {/* Visual progress indicator */}
      <ol
        aria-label="Étapes de la demande de consultation"
        className="mb-12 grid grid-cols-2 gap-4 sm:grid-cols-4 border-b border-navy-950/12 pb-6"
      >
        {STEPS.map((s) => {
          const isCurrent = s.id === step;
          const isDone = s.id < step;
          return (
            <li key={s.id} className="flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "inline-flex h-6 w-6 items-center justify-center border text-[0.6875rem] font-medium transition-colors",
                    isCurrent
                      ? "border-navy-950 bg-navy-950 text-ivory-50"
                      : isDone
                        ? "border-gold-500 bg-gold-500 text-ivory-50"
                        : "border-navy-950/20 text-stone-500"
                  )}
                >
                  {s.id}
                </span>
                <span
                  className={cn(
                    "text-xs uppercase tracking-[0.14em]",
                    isCurrent ? "text-navy-950 font-medium" : "text-stone-500"
                  )}
                >
                  {s.label}
                </span>
              </div>
              <div
                className={cn(
                  "h-0.5 w-full transition-colors",
                  isDone || isCurrent ? "bg-navy-950" : "bg-navy-950/10"
                )}
                aria-hidden="true"
              />
            </li>
          );
        })}
      </ol>

      <form onSubmit={handleSubmit} noValidate>
        {/* Honeypot */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="consultation-website">Site web</label>
          <input
            id="consultation-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {step === 1 && (
              <>
                <div>
                  <h2 className="font-display text-3xl text-navy-950">
                    Vos coordonnées
                  </h2>
                  <p className="mt-2 text-sm text-stone-600">
                    Ces informations permettent au cabinet de revenir vers vous
                    en toute discrétion.
                  </p>
                </div>

                <div>
                  <label htmlFor="c-name" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
                    Nom complet <span className="text-gold-600">*</span>
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    autoComplete="name"
                    value={draft.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    className={cn(inputClass, errors.fullName && "border-red-700")}
                    placeholder="Votre nom et prénom"
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-red-700">{errors.fullName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-email" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
                      Email <span className="text-gold-600">*</span>
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      autoComplete="email"
                      value={draft.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      className={cn(inputClass, errors.email && "border-red-700")}
                      placeholder="nom@exemple.com"
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-red-700">{errors.email}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
                      Téléphone <span className="text-gold-600">*</span>
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      autoComplete="tel"
                      value={draft.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      className={cn(inputClass, errors.phone && "border-red-700")}
                      placeholder="+ ..."
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-red-700">{errors.phone}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <h2 className="font-display text-3xl text-navy-950">
                    Votre besoin juridique
                  </h2>
                  <p className="mt-2 text-sm text-stone-600">
                    Précisez le cadre général de votre demande sans transmettre
                    de pièces confidentielles à ce stade.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-domain" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
                      Périmètre concerné <span className="text-gold-600">*</span>
                    </label>
                    <select
                      id="c-domain"
                      value={draft.domain}
                      onChange={(e) => updateField("domain", e.target.value)}
                      className={inputClass}
                    >
                      {domainOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="c-type" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
                      Nature de la demande <span className="text-gold-600">*</span>
                    </label>
                    <select
                      id="c-type"
                      value={draft.requestType}
                      onChange={(e) => updateField("requestType", e.target.value)}
                      className={inputClass}
                    >
                      {CONSULTATION_TYPES.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="c-summary" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
                    Description synthétique de la situation <span className="text-gold-600">*</span>
                  </label>
                  <textarea
                    id="c-summary"
                    rows={6}
                    value={draft.situationSummary}
                    onChange={(e) => updateField("situationSummary", e.target.value)}
                    className={cn(
                      inputClass,
                      "resize-y",
                      errors.situationSummary && "border-red-700"
                    )}
                    placeholder="Résumez les grandes lignes de votre situation et votre objectif principal."
                  />
                  {errors.situationSummary && (
                    <p className="mt-1.5 text-xs text-red-700">
                      {errors.situationSummary}
                    </p>
                  )}
                </div>

                <aside className="flex items-start gap-3 border-l-2 border-gold-500 bg-ivory-100 p-4 text-xs leading-relaxed text-stone-700">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                  <p>
                    Par mesure de sécurité, aucun téléversement de document n&apos;est
                    proposé sur ce formulaire public. Les pièces utiles pourront
                    être échangées ultérieurement par un canal sécurisé convenu
                    avec le cabinet.
                  </p>
                </aside>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <h2 className="font-display text-3xl text-navy-950">
                    Préférences d&apos;échange
                  </h2>
                  <p className="mt-2 text-sm text-stone-600">
                    Indiquez la modalité et les disponibilités qui vous
                    conviennent (sous réserve d&apos;accord après examen préalable).
                  </p>
                </div>

                <fieldset>
                  <legend className="text-xs uppercase tracking-[0.16em] text-navy-900 mb-3">
                    Moyen de contact souhaité <span className="text-gold-600">*</span>
                  </legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {CONTACT_PREFERENCES.map((option) => {
                      const active = draft.preferredContact === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => updateField("preferredContact", option)}
                          className={cn(
                            "border px-4 py-3.5 text-left text-sm transition-colors",
                            active
                              ? "border-navy-950 bg-navy-950 text-ivory-50"
                              : "border-navy-950/18 bg-white text-navy-900 hover:border-navy-950/45"
                          )}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="pt-2">
                  <legend className="text-xs uppercase tracking-[0.16em] text-navy-900 mb-3">
                    Disponibilité souhaitée <span className="text-gold-600">*</span>
                  </legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {AVAILABILITY_OPTIONS.map((option) => {
                      const active = draft.availability === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => updateField("availability", option)}
                          className={cn(
                            "border px-4 py-3.5 text-left text-sm transition-colors",
                            active
                              ? "border-navy-950 bg-navy-950 text-ivory-50"
                              : "border-navy-950/18 bg-white text-navy-900 hover:border-navy-950/45"
                          )}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </>
            )}

            {step === 4 && (
              <>
                <div>
                  <h2 className="font-display text-3xl text-navy-950">
                    Récapitulatif et confirmation
                  </h2>
                  <p className="mt-2 text-sm text-stone-600">
                    Vérifiez vos informations avant de finaliser votre demande.
                  </p>
                </div>

                <dl className="divide-y divide-navy-950/12 border-t border-b border-navy-950/12 text-sm">
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-stone-500">Identité</dt>
                    <dd className="sm:col-span-2 text-navy-950">
                      {draft.fullName} — {draft.email} — {draft.phone}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-stone-500">Périmètre</dt>
                    <dd className="sm:col-span-2 text-navy-950">{draft.domain}</dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-stone-500">Nature</dt>
                    <dd className="sm:col-span-2 text-navy-950">{draft.requestType}</dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-stone-500">Échange souhaité</dt>
                    <dd className="sm:col-span-2 text-navy-950">
                      {draft.preferredContact} · {draft.availability}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-stone-500">Situation</dt>
                    <dd className="sm:col-span-2 whitespace-pre-line text-stone-700 leading-relaxed">
                      {draft.situationSummary}
                    </dd>
                  </div>
                </dl>

                <label className="flex items-start gap-3 cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={draft.consent}
                    onChange={(e) => updateField("consent", e.target.checked)}
                    className="mt-1 h-4 w-4 accent-navy-950"
                  />
                  <span className="text-xs leading-relaxed text-stone-600">
                    J&apos;accepte le traitement de ces informations aux fins
                    d&apos;examen préalable de ma demande conformément à la{" "}
                    <Link
                      href="/politique-de-confidentialite"
                      className="underline text-navy-950 hover:text-gold-600"
                    >
                      politique de confidentialité
                    </Link>
                    . Je comprends que cette démarche ne constitue pas une
                    confirmation automatique de rendez-vous, que les honoraires
                    sont communiqués après examen de la demande, et qu&apos;elle
                    ne crée pas à elle seule une relation avocat-client.
                  </span>
                </label>
                {errors.consent && (
                  <p className="text-xs text-red-700">{errors.consent}</p>
                )}

                {submitState.kind === "not_configured" && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 border-l-2 border-gold-500 bg-ivory-100 p-4 text-sm text-stone-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-navy-950">
                        Canal d&apos;envoi non encore configuré
                      </p>
                      <p className="mt-1 text-xs leading-relaxed">
                        {submitState.message}
                      </p>
                    </div>
                  </div>
                )}

                {submitState.kind === "error" && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 border-l-2 border-red-700 bg-red-50/70 p-4 text-xs text-red-900"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <p>{submitState.message}</p>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Step controls */}
        <div className="mt-10 flex flex-col-reverse gap-4 border-t border-navy-950/12 pt-8 sm:flex-row sm:items-center sm:justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center justify-center gap-2 border border-navy-950/20 px-6 py-3.5 text-xs uppercase tracking-[0.16em] text-navy-950 transition-colors hover:border-navy-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Étape précédente
            </button>
          ) : (
            <span className="text-xs text-stone-500">
              Vos réponses sont conservées localement pendant la saisie.
            </span>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-2.5 bg-navy-950 px-8 py-3.5 text-xs uppercase tracking-[0.18em] text-ivory-50 transition-colors hover:bg-navy-800"
            >
              Continuer
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitState.kind === "submitting"}
              className="inline-flex items-center justify-center gap-2.5 bg-navy-950 px-8 py-4 text-xs uppercase tracking-[0.18em] text-ivory-50 transition-colors hover:bg-navy-800 disabled:opacity-60"
            >
              {submitState.kind === "submitting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Vérification…
                </>
              ) : (
                "Soumettre la demande"
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
