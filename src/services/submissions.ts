import type { ContactFormInput, ConsultationFormInput } from "@/schemas/forms";
import { isSmtpConfigured, sendEmailViaSmtp } from "@/lib/email/smtp";
import { renderSubmissionEmail } from "@/lib/email/templates";

export type DeliveryResult =
  | { status: "delivered"; channel: "smtp" | "resend" | "webhook"; referenceId: string }
  | { status: "not_configured"; message: string }
  | { status: "error"; message: string };

function createReferenceId(prefix: "CNT" | "CST"): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SP-${prefix}-${stamp}-${rand}`;
}

async function sendViaResend(params: {
  subject: string;
  replyTo: string;
  html: string;
  text: string;
  referenceId: string;
}): Promise<DeliveryResult | null> {
  if (isSmtpConfigured()) {
    const to =
      process.env.CONTACT_RECIPIENT_EMAIL?.trim() ||
      process.env.CONTACT_EMAIL?.trim() ||
      process.env.SMTP_USER?.trim();
    if (to) {
      const smtpRes = await sendEmailViaSmtp({
        to,
        replyTo: params.replyTo,
        subject: params.subject,
        html: params.html,
        text: params.text,
      });
      if (smtpRes.ok) {
        return {
          status: "delivered",
          channel: "smtp",
          referenceId: params.referenceId,
        };
      }
      return {
        status: "error",
        message:
          "Le service d'acheminement SMTP n'a pas pu traiter votre demande. Veuillez réessayer ultérieurement.",
      };
    }
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to =
    process.env.CONTACT_RECIPIENT_EMAIL?.trim() ||
    process.env.CONTACT_EMAIL?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();

  if (!apiKey || !to || !from) {
    return null;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: params.replyTo,
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    if (!response.ok) {
      return {
        status: "error",
        message:
          "Le service d'acheminement email n'a pas pu traiter votre demande. Veuillez réessayer ultérieurement.",
      };
    }

    return {
      status: "delivered",
      channel: "resend",
      referenceId: params.referenceId,
    };
  } catch {
    return {
      status: "error",
      message:
        "Une erreur technique est survenue lors de la transmission. Aucune confirmation d'envoi n'a été enregistrée.",
    };
  }
}

async function sendViaWebhook(
  kind: "contact" | "consultation",
  payload: Record<string, unknown>,
  referenceId: string
): Promise<DeliveryResult | null> {
  const webhookUrl = process.env.FORMS_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return null;
  }

  const secret = process.env.FORMS_WEBHOOK_SECRET?.trim();

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(secret ? { "X-Webhook-Secret": secret } : {}),
      },
      body: JSON.stringify({
        kind,
        referenceId,
        receivedAt: new Date().toISOString(),
        data: payload,
      }),
    });

    if (!response.ok) {
      return {
        status: "error",
        message:
          "Le serveur de réception du cabinet n'a pas pu enregistrer votre demande. Veuillez réessayer ultérieurement.",
      };
    }

    return {
      status: "delivered",
      channel: "webhook",
      referenceId,
    };
  } catch {
    return {
      status: "error",
      message:
        "Impossible de joindre le service de réception pour le moment. Aucun envoi n'a été effectué.",
    };
  }
}

export async function dispatchContactSubmission(
  input: ContactFormInput
): Promise<DeliveryResult> {
  const referenceId = createReferenceId("CNT");

  const webhookResult = await sendViaWebhook(
    "contact",
    {
      fullName: input.fullName,
      email: input.email,
      phone: input.phone || null,
      subject: input.subject,
      message: input.message,
    },
    referenceId
  );
  if (webhookResult) return webhookResult;

  const { html, text } = renderSubmissionEmail({
    heading: "Nouveau message de contact",
    referenceId,
    fields: [
      { label: "Nom", value: input.fullName },
      { label: "Email", value: input.email },
      { label: "Téléphone", value: input.phone || "Non renseigné" },
      { label: "Objet", value: input.subject },
    ],
    messageLabel: "Message",
    message: input.message,
  });

  const emailResult = await sendViaResend({
    subject: `[Contact] ${input.subject} (${referenceId})`,
    replyTo: input.email,
    html,
    text,
    referenceId,
  });
  if (emailResult) return emailResult;

  return {
    status: "not_configured",
    message:
      "Vos informations ont bien été validées, mais le service d'acheminement serveur (email ou webhook) n'est pas encore configuré sur cet environnement. Aucun message n'a été transmis au cabinet.",
  };
}

export async function dispatchConsultationSubmission(
  input: ConsultationFormInput
): Promise<DeliveryResult> {
  const referenceId = createReferenceId("CST");

  const webhookResult = await sendViaWebhook(
    "consultation",
    {
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      domain: input.domain,
      requestType: input.requestType,
      situationSummary: input.situationSummary,
      preferredContact: input.preferredContact,
      availability: input.availability,
    },
    referenceId
  );
  if (webhookResult) return webhookResult;

  const { html, text } = renderSubmissionEmail({
    heading: "Nouvelle demande de consultation",
    referenceId,
    fields: [
      { label: "Nom", value: input.fullName },
      { label: "Email", value: input.email },
      { label: "Téléphone", value: input.phone },
      { label: "Domaine", value: input.domain },
      { label: "Nature", value: input.requestType },
      { label: "Contact souhaité", value: input.preferredContact },
      { label: "Disponibilité", value: input.availability },
    ],
    messageLabel: "Résumé de la situation",
    message: input.situationSummary,
  });

  const emailResult = await sendViaResend({
    subject: `[Consultation] ${input.domain} — ${input.fullName} (${referenceId})`,
    replyTo: input.email,
    html,
    text,
    referenceId,
  });
  if (emailResult) return emailResult;

  return {
    status: "not_configured",
    message:
      "Votre demande a été vérifiée et récapitulée avec succès, mais aucun canal de transmission serveur (email ou webhook) n'est encore activé sur cet environnement. Aucune demande n'a donc été envoyée au cabinet.",
  };
}
