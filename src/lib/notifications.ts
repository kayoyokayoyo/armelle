import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isSmtpConfigured, sendEmailViaSmtp } from "@/lib/email/smtp";

export interface NotificationPayload {
  recipientUserId: string;
  recipientEmail?: string | null;
  kind: string;
  title: string;
  /** Contenu non confidentiel (aucun détail sensible de dossier dans l'e-mail). */
  bodySafe: string;
  linkPath?: string;
  entityType?: string;
  entityId?: string;
  idempotencyKey?: string;
  sendEmail?: boolean;
}

/**
 * Crée une notification interne idempotente et tente l'envoi e-mail via Resend
 * si configuré. Trace les échecs dans `notification_deliveries`.
 */
export async function createNotification(payload: NotificationPayload): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const { data: notification, error } = await admin
    .from("notifications")
    .upsert(
      {
        recipient_user_id: payload.recipientUserId,
        kind: payload.kind,
        title: payload.title,
        body_safe: payload.bodySafe,
        link_path: payload.linkPath ?? null,
        entity_type: payload.entityType ?? null,
        entity_id: payload.entityId ?? null,
        idempotency_key: payload.idempotencyKey ?? null,
      },
      { onConflict: "idempotency_key", ignoreDuplicates: true }
    )
    .select("id")
    .maybeSingle();

  if (error || !notification) return;

  await admin.from("notification_deliveries").insert({
    notification_id: notification.id,
    channel: "in_app",
    status: "sent",
    provider: "supabase",
    attempts: 1,
    last_attempt_at: new Date().toISOString(),
  });

  if (!payload.sendEmail || !payload.recipientEmail) return;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  const ctaUrl = payload.linkPath ? `${siteUrl}${payload.linkPath}` : `${siteUrl}/connexion`;
  const subject = `[KMA Juridique] ${payload.title}`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;color:#0f1f33;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:4px;background:#ffffff;">
      <p style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#2b6cb0;margin:0 0 8px;font-weight:600;">KABILA MUTEKE ARMEL — AVOCAT</p>
      <h2 style="margin:0 0 12px;font-size:20px;color:#0f1f33;">${payload.title}</h2>
      <p style="font-size:14px;line-height:1.6;color:#334155;margin:0;">${payload.bodySafe}</p>
      <p style="margin-top:22px;">
        <a href="${ctaUrl}" style="display:inline-block;background:#2b6cb0;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:4px;font-size:14px;font-weight:600;">Accéder à l'espace sécurisé</a>
      </p>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0 14px;" />
      <p style="margin:0;font-size:12px;color:#64748b;">Barreau du Lualaba · Kolwezi, Lualaba — RDC</p>
    </div>
  `;
  const text = `${payload.title}\n\n${payload.bodySafe}\n\nAccéder : ${ctaUrl}`;

  if (isSmtpConfigured()) {
    const smtpRes = await sendEmailViaSmtp({
      to: payload.recipientEmail,
      subject,
      html,
      text,
    });
    await admin.from("notification_deliveries").insert({
      notification_id: notification.id,
      channel: "email",
      status: smtpRes.ok ? "sent" : "failed",
      provider: "smtp",
      provider_message_id: smtpRes.ok ? smtpRes.messageId : null,
      error_message: smtpRes.ok ? null : smtpRes.error,
      attempts: 1,
      last_attempt_at: new Date().toISOString(),
    });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from) {
    await admin.from("notification_deliveries").insert({
      notification_id: notification.id,
      channel: "email",
      status: "skipped",
      provider: "smtp",
      error_message: "Aucun service email (SMTP ou Resend) configuré.",
      attempts: 0,
    });
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [payload.recipientEmail],
        subject,
        html,
        text,
      }),
    });

    if (res.ok) {
      const json = (await res.json().catch(() => ({}))) as { id?: string };
      await admin.from("notification_deliveries").insert({
        notification_id: notification.id,
        channel: "email",
        status: "sent",
        provider: "resend",
        provider_message_id: json.id ?? null,
        attempts: 1,
        last_attempt_at: new Date().toISOString(),
      });
    } else {
      await admin.from("notification_deliveries").insert({
        notification_id: notification.id,
        channel: "email",
        status: "failed",
        provider: "resend",
        error_message: `HTTP ${res.status}`,
        attempts: 1,
        last_attempt_at: new Date().toISOString(),
      });
    }
  } catch (err) {
    await admin.from("notification_deliveries").insert({
      notification_id: notification.id,
      channel: "email",
      status: "failed",
      provider: "resend",
      error_message: err instanceof Error ? err.message : "Erreur réseau Resend",
      attempts: 1,
      last_attempt_at: new Date().toISOString(),
    });
  }
}
