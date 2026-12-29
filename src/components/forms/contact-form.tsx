"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { contactFormSchema } from "@/schemas/forms";
import { cn } from "@/lib/utils";

type FormStatus =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "delivered"; message: string; referenceId: string }
  | { kind: "not_configured"; message: string }
  | { kind: "error"; message: string };

interface FieldErrors {
  fullName?: string[];
  email?: string[];
  phone?: string[];
  subject?: string[];
  message?: string[];
  consent?: string[];
}

export function ContactForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>({ kind: "idle" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});

    const payload = {
      fullName,
      email,
      phone,
      subject,
      message,
      consent: consent as true,
      website,
    };

    const parsed = contactFormSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      setStatus({
        kind: "error",
        message: "Veuillez vérifier les champs indiqués ci-dessous.",
      });
      return;
    }

    setStatus({ kind: "submitting" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = await response.json();

      if (response.ok && data.delivered) {
        setStatus({
          kind: "delivered",
          message: data.message,
          referenceId: data.referenceId,
        });
        setFullName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
        setConsent(false);
        return;
      }

      if (data.code === "NOT_CONFIGURED") {
        setStatus({
          kind: "not_configured",
          message: data.message,
        });
        return;
      }

      if (data.fieldErrors) {
        setFieldErrors(data.fieldErrors);
      }

      setStatus({
        kind: "error",
        message:
          data.message ||
          "Une erreur est survenue lors de l'envoi. Veuillez réessayer.",
      });
    } catch {
      setStatus({
        kind: "error",
        message:
          "Connexion impossible avec le serveur. Aucun message n'a été transmis.",
      });
    }
  }

  if (status.kind === "delivered") {
    return (
      <div
        role="status"
        className="border-t-2 border-navy-950 bg-ivory-100 p-8 sm:p-10"
      >
        <div className="flex items-start gap-4">
          <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-navy-900" aria-hidden="true" />
          <div>
            <p className="eyebrow text-gold-600">Message transmis</p>
            <h3 className="mt-2 font-display text-3xl text-navy-950">
              Votre demande a bien été reçue.
            </h3>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-stone-700">
              {status.message}
            </p>
            <p className="mt-4 text-xs uppercase tracking-[0.16em] text-stone-500">
              Référence : <strong className="text-navy-950">{status.referenceId}</strong>
            </p>
            <button
              type="button"
              onClick={() => setStatus({ kind: "idle" })}
              className="mt-8 border border-navy-950/25 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-navy-950 hover:bg-navy-950 hover:text-ivory-50 transition-colors"
            >
              Envoyer un autre message
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-2 w-full border border-navy-950/18 bg-white px-4 py-3 text-sm text-navy-950 placeholder:text-stone-400 transition-colors focus:border-navy-950 focus:outline-none";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Anti-spam honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Site web</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
            Nom complet <span className="text-gold-600">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.fullName)}
            className={cn(inputClass, fieldErrors.fullName && "border-red-700")}
            placeholder="Votre nom et prénom"
          />
          {fieldErrors.fullName && (
            <p className="mt-1.5 text-xs text-red-700">{fieldErrors.fullName[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
            Adresse email <span className="text-gold-600">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            className={cn(inputClass, fieldErrors.email && "border-red-700")}
            placeholder="nom@exemple.com"
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs text-red-700">{fieldErrors.email[0]}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-phone" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
            Téléphone <span className="text-stone-400 normal-case tracking-normal">(facultatif)</span>
          </label>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
            placeholder="+ ..."
          />
          {fieldErrors.phone && (
            <p className="mt-1.5 text-xs text-red-700">{fieldErrors.phone[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-subject" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
            Objet <span className="text-gold-600">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            aria-invalid={Boolean(fieldErrors.subject)}
            className={cn(inputClass, fieldErrors.subject && "border-red-700")}
            placeholder="Objet de votre prise de contact"
          />
          {fieldErrors.subject && (
            <p className="mt-1.5 text-xs text-red-700">{fieldErrors.subject[0]}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs uppercase tracking-[0.16em] text-navy-900">
          Message <span className="text-gold-600">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={6}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(fieldErrors.message)}
          className={cn(inputClass, "resize-y", fieldErrors.message && "border-red-700")}
          placeholder="Présentez brièvement votre demande. Par précaution, n'incluez aucune pièce ou donnée confidentielle sensible."
        />
        {fieldErrors.message && (
          <p className="mt-1.5 text-xs text-red-700">{fieldErrors.message[0]}</p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={Boolean(fieldErrors.consent)}
            className="mt-1 h-4 w-4 accent-navy-950"
          />
          <span className="text-xs leading-relaxed text-stone-600">
            J&apos;accepte que les informations saisies soient utilisées pour
            répondre à ma demande, conformément à la{" "}
            <Link
              href="/politique-de-confidentialite"
              className="underline text-navy-950 hover:text-gold-600"
            >
              politique de confidentialité
            </Link>
            . Cette prise de contact ne crée pas automatiquement de relation
            avocat-client.
          </span>
        </label>
        {fieldErrors.consent && (
          <p className="mt-1.5 text-xs text-red-700">{fieldErrors.consent[0]}</p>
        )}
      </div>

      {status.kind === "not_configured" && (
        <div
          role="alert"
          className="flex items-start gap-3 border-l-2 border-gold-500 bg-ivory-100 p-4 text-sm text-stone-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
          <div>
            <p className="font-medium text-navy-950">Transmission non activée</p>
            <p className="mt-1 text-xs leading-relaxed">{status.message}</p>
          </div>
        </div>
      )}

      {status.kind === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 border-l-2 border-red-700 bg-red-50/70 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="text-xs leading-relaxed">{status.message}</p>
        </div>
      )}

      <div className="pt-2">
        <button
          type="submit"
          disabled={status.kind === "submitting"}
          className="inline-flex items-center justify-center gap-2.5 bg-navy-950 px-8 py-4 text-xs font-medium uppercase tracking-[0.18em] text-ivory-50 transition-colors hover:bg-navy-800 disabled:opacity-60"
        >
          {status.kind === "submitting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Vérification et envoi…
            </>
          ) : (
            <>
              Transmettre le message
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
