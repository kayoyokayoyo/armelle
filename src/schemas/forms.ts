import { z } from "zod";

export const contactFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Veuillez renseigner votre nom complet (au moins 2 caractères).")
    .max(120, "Le nom ne peut pas dépasser 120 caractères."),
  email: z
    .string()
    .trim()
    .email("Veuillez saisir une adresse email valide.")
    .max(180, "L'adresse email est trop longue."),
  phone: z
    .string()
    .trim()
    .max(40, "Le numéro de téléphone est trop long.")
    .optional()
    .or(z.literal("")),
  subject: z
    .string()
    .trim()
    .min(3, "Veuillez préciser l'objet de votre message.")
    .max(160, "L'objet ne peut pas dépasser 160 caractères."),
  message: z
    .string()
    .trim()
    .min(20, "Votre message doit contenir au moins 20 caractères afin d'être compris.")
    .max(4000, "Votre message ne peut pas dépasser 4 000 caractères."),
  consent: z.literal(true, {
    errorMap: () => ({
      message:
        "Veuillez accepter la politique de confidentialité pour transmettre votre demande.",
    }),
  }),
  /** Champ anti-spam discret (doit rester vide) */
  website: z.string().max(0, "Requête invalide.").optional().or(z.literal("")),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

export const CONSULTATION_TYPES = [
  "Premier entretien d'orientation",
  "Analyse d'une situation juridique",
  "Accompagnement ponctuel",
  "Accompagnement suivi",
  "Autre demande",
] as const;

export const CONTACT_PREFERENCES = [
  "En présentiel (Kolwezi, selon accord)",
  "Par téléphone (selon accord)",
  "Par WhatsApp (selon accord)",
  "Par email",
] as const;

export const AVAILABILITY_OPTIONS = [
  "Matinée (en semaine)",
  "Après-midi (en semaine)",
  "Fin de journée",
  "Indifférent / à convenir",
] as const;

export const consultationFormSchema = z.object({
  // Étape 1 — Identification
  fullName: z
    .string()
    .trim()
    .min(2, "Veuillez renseigner votre nom complet.")
    .max(120, "Le nom ne peut pas dépasser 120 caractères."),
  email: z
    .string()
    .trim()
    .email("Veuillez saisir une adresse email valide.")
    .max(180, "L'adresse email est trop longue."),
  phone: z
    .string()
    .trim()
    .min(6, "Veuillez renseigner un numéro de téléphone joignable.")
    .max(40, "Le numéro de téléphone est trop long."),
  // Étape 2 — Besoin juridique
  domain: z
    .string()
    .trim()
    .min(2, "Veuillez sélectionner le périmètre concerné.")
    .max(120),
  requestType: z
    .string()
    .trim()
    .min(2, "Veuillez préciser la nature de la demande.")
    .max(120),
  situationSummary: z
    .string()
    .trim()
    .min(
      25,
      "Merci de décrire brièvement votre situation (au moins 25 caractères, sans joindre de pièces confidentielles)."
    )
    .max(4000, "La description ne peut pas dépasser 4 000 caractères."),
  // Étape 3 — Préférences
  preferredContact: z
    .string()
    .trim()
    .min(2, "Veuillez choisir votre moyen de contact souhaité.")
    .max(80),
  availability: z
    .string()
    .trim()
    .min(2, "Veuillez indiquer une préférence de disponibilité.")
    .max(120),
  // Étape 4 — Confirmation
  consent: z.literal(true, {
    errorMap: () => ({
      message:
        "Veuillez confirmer avoir pris connaissance du cadre de confidentialité avant l'envoi.",
    }),
  }),
  website: z.string().max(0, "Requête invalide.").optional().or(z.literal("")),
});

export type ConsultationFormInput = z.infer<typeof consultationFormSchema>;
