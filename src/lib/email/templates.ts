export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface EmailLayoutOptions {
  title: string;
  previewText?: string;
  eyebrow?: string;
  contentHtml: string;
  cta?: {
    label: string;
    url: string;
  };
  note?: string;
  directLink?: string;
}

/**
 * Gabarit HTML unique des e-mails KMA Légal (Design System v3.0 « Editorial Clarity »).
 * Sobre, lisible sur mobile et compatible avec Gmail, Outlook et Apple Mail.
 */
export function renderEmailLayout({
  title,
  previewText,
  eyebrow = "KMA Légal",
  contentHtml,
  cta,
  note,
  directLink,
}: EmailLayoutOptions): string {
  const safeTitle = escapeHtml(title);
  const safeEyebrow = escapeHtml(eyebrow);
  const safePreview = previewText ? escapeHtml(previewText) : safeTitle;

  const ctaBlock = cta
    ? `
      <tr>
        <td style="padding:24px 0 0;">
          <a href="${escapeHtml(cta.url)}" style="display:inline-block;background-color:#2E68A6;color:#FFFFFF;text-decoration:none;font-family:Inter,Arial,sans-serif;font-size:14px;font-weight:600;line-height:1;padding:13px 24px;border-radius:9999px;">
            ${escapeHtml(cta.label)}
          </a>
        </td>
      </tr>`
    : "";

  const directLinkBlock = directLink
    ? `
      <tr>
        <td style="padding:16px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.5;color:#64748B;word-break:break-all;">
          Lien direct : <a href="${escapeHtml(directLink)}" style="color:#2E68A6;text-decoration:underline;">${escapeHtml(directLink)}</a>
        </td>
      </tr>`
    : "";

  const noteBlock = note
    ? `<p style="margin:8px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.5;color:#64748B;">${escapeHtml(note)}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F4F7FA;font-family:Inter,Arial,sans-serif;color:#18293A;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${safePreview}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F4F7FA;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E4EAF1;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="height:3px;background-color:#2E68A6;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:28px 28px 24px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="padding-bottom:18px;border-bottom:1px solid #E4EAF1;">
                      <p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#2E68A6;">
                        ${safeEyebrow}
                      </p>
                      <p style="margin:4px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;color:#64748B;">
                        Conseil &bull; Assistance &bull; Défense
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding-top:22px;">
                      <h1 style="margin:0 0 12px;font-family:Inter,Arial,sans-serif;font-size:20px;font-weight:700;line-height:1.3;color:#18293A;">
                        ${safeTitle}
                      </h1>
                      ${contentHtml}
                    </td>
                  </tr>
                  ${ctaBlock}
                  ${directLinkBlock}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px;background-color:#F4F7FA;border-top:1px solid #E4EAF1;">
                <p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.5;color:#64748B;">
                  <strong style="color:#18293A;font-weight:600;">KMA Légal</strong> &middot; Barreau du Lualaba<br />
                  Kolwezi, Lualaba &mdash; RDC &middot; <a href="mailto:kabilaarmel@gmail.com" style="color:#2E68A6;text-decoration:none;">kabilaarmel@gmail.com</a>
                </p>
                ${noteBlock}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderNotificationEmail(params: {
  title: string;
  body: string;
  ctaUrl: string;
  ctaLabel?: string;
}): { html: string; text: string } {
  const ctaLabel = params.ctaLabel || "Accéder à mon espace";
  const html = renderEmailLayout({
    title: params.title,
    previewText: params.body,
    contentHtml: `<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:14px;line-height:1.65;color:#4A5A6B;">${escapeHtml(params.body)}</p>`,
    cta: { label: ctaLabel, url: params.ctaUrl },
    note: "Par confidentialité, les détails sensibles de votre dossier ne figurent jamais dans cet e-mail.",
  });
  const text = [
    "KMA LÉGAL — Conseil • Assistance • Défense",
    "",
    params.title,
    "",
    params.body,
    "",
    `${ctaLabel} : ${params.ctaUrl}`,
    "",
    "Barreau du Lualaba · Kolwezi, Lualaba — RDC · kabilaarmel@gmail.com",
  ].join("\n");

  return { html, text };
}

export function renderInvitationEmail(params: {
  activationUrl: string;
}): { html: string; text: string } {
  const intro =
    "Le cabinet KMA Légal vous invite à activer votre accès personnel et sécurisé. Ce lien individuel est valable 7 jours.";
  const html = renderEmailLayout({
    title: "Invitation à activer votre accès",
    previewText: intro,
    contentHtml: `<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:14px;line-height:1.65;color:#4A5A6B;">${escapeHtml(intro)}</p>`,
    cta: { label: "Activer mon accès", url: params.activationUrl },
    directLink: params.activationUrl,
    note: "Si vous n'attendiez pas cette invitation, vous pouvez ignorer ce message.",
  });
  const text = [
    "KMA LÉGAL — Conseil • Assistance • Défense",
    "",
    "Invitation à activer votre accès",
    "",
    intro,
    "",
    params.activationUrl,
    "",
    "Si vous n'attendiez pas cette invitation, ignorez simplement ce message.",
    "Barreau du Lualaba · Kolwezi, Lualaba — RDC · kabilaarmel@gmail.com",
  ].join("\n");

  return { html, text };
}

export function renderSubmissionEmail(params: {
  heading: string;
  referenceId: string;
  fields: Array<{ label: string; value: string }>;
  messageLabel: string;
  message: string;
}): { html: string; text: string } {
  const rowsHtml = params.fields
    .map(
      (field) => `
        <tr>
          <td style="padding:6px 12px 6px 0;font-family:Inter,Arial,sans-serif;font-size:13px;font-weight:600;color:#18293A;vertical-align:top;white-space:nowrap;">${escapeHtml(field.label)}</td>
          <td style="padding:6px 0;font-family:Inter,Arial,sans-serif;font-size:13px;color:#4A5A6B;vertical-align:top;">${escapeHtml(field.value)}</td>
        </tr>`
    )
    .join("");

  const contentHtml = `
    <p style="margin:0 0 16px;font-family:Inter,Arial,sans-serif;font-size:13px;color:#64748B;">
      Référence : <strong style="color:#18293A;">${escapeHtml(params.referenceId)}</strong>
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F4F7FA;border:1px solid #E4EAF1;border-radius:12px;padding:12px 16px;">
      ${rowsHtml}
    </table>
    <p style="margin:18px 0 8px;font-family:Inter,Arial,sans-serif;font-size:13px;font-weight:600;color:#18293A;">
      ${escapeHtml(params.messageLabel)}
    </p>
    <div style="margin:0;padding:14px 16px;background-color:#F4F7FA;border:1px solid #E4EAF1;border-radius:12px;font-family:Inter,Arial,sans-serif;font-size:14px;line-height:1.65;color:#4A5A6B;white-space:pre-line;">${escapeHtml(params.message)}</div>
  `;

  const html = renderEmailLayout({
    title: params.heading,
    previewText: `Référence ${params.referenceId}`,
    contentHtml,
    note: "Message transmis depuis le formulaire officiel du site KMA Légal.",
  });

  const text = [
    "KMA LÉGAL — Conseil • Assistance • Défense",
    "",
    params.heading,
    `Référence : ${params.referenceId}`,
    "",
    ...params.fields.map((field) => `${field.label} : ${field.value}`),
    "",
    `${params.messageLabel} :`,
    params.message,
  ].join("\n");

  return { html, text };
}
