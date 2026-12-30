"use server";

import { revalidatePath } from "next/cache";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/security/audit";
import { createNotification } from "@/lib/notifications";
import type { BlogPostStatus, DocumentReviewStatus } from "@/types/private";
import type { ActionResult } from "@/app/espace-avocat/actions";

export async function reviewDocumentAction(
  documentId: string,
  status: DocumentReviewStatus,
  lawyerComment: string
): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const { data: doc } = await supabase
    .from("documents")
    .select("id, title, client_id, clients(user_id, email)")
    .eq("id", documentId)
    .single();
  if (!doc) return { ok: false, message: "Document introuvable." };

  await supabase
    .from("documents")
    .update({ review_status: status })
    .eq("id", documentId);

  await supabase.from("document_reviews").insert({
    document_id: documentId,
    status,
    lawyer_comment: lawyerComment.trim() || null,
    reviewed_by: session.userId,
  });

  const clientRel = doc.clients as unknown as { user_id?: string | null; email?: string | null } | null;
  if (clientRel?.user_id && (status === "accepted" || status === "replacement_requested")) {
    await createNotification({
      recipientUserId: clientRel.user_id,
      recipientEmail: clientRel.email,
      kind: "document_review",
      title: status === "accepted" ? "Document validé" : "Remplacement de document demandé",
      bodySafe: `Le statut de votre document « ${doc.title} » a été mis à jour. Connectez-vous pour consulter le détail.`,
      linkPath: "/espace-client/documents",
      entityType: "document",
      entityId: documentId,
      idempotencyKey: `doc-review-${documentId}-${status}-${Date.now()}`,
      sendEmail: true,
    });
  }

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: "document.reviewed",
    entityType: "document",
    entityId: documentId,
    summary: `Examen document : ${status}`,
  });

  revalidatePath("/espace-avocat/documents");
  revalidatePath("/espace-client/documents");
  return { ok: true, message: "Examen du document enregistré." };
}

export async function toggleDocumentShareAction(
  documentId: string,
  clientId: string,
  share: boolean
): Promise<ActionResult> {
  const session = await requireLawyer();
  const admin = createSupabaseAdminClient();
  if (!admin) return { ok: false, message: "Service non configuré." };

  if (share) {
    await admin.from("document_shares").upsert(
      {
        document_id: documentId,
        client_id: clientId,
        can_download: true,
        shared_by: session.userId,
        shared_at: new Date().toISOString(),
        revoked_at: null,
        revoked_by: null,
      },
      { onConflict: "document_id,client_id" }
    );
    await admin.from("documents").update({ visibility: "shared" }).eq("id", documentId);

    const { data: client } = await admin
      .from("clients")
      .select("user_id, email")
      .eq("id", clientId)
      .maybeSingle();

    if (client?.user_id) {
      await createNotification({
        recipientUserId: client.user_id,
        recipientEmail: client.email,
        kind: "document_shared",
        title: "Nouveau document partagé",
        bodySafe: "KMA Légal a partagé un document dans votre espace sécurisé.",
        linkPath: "/espace-client/documents",
        entityType: "document",
        entityId: documentId,
        idempotencyKey: `doc-share-${documentId}-${clientId}-${Date.now()}`,
        sendEmail: true,
      });
    }
  } else {
    await admin
      .from("document_shares")
      .update({ revoked_at: new Date().toISOString(), revoked_by: session.userId })
      .eq("document_id", documentId)
      .eq("client_id", clientId);
    await admin.from("documents").update({ visibility: "private" }).eq("id", documentId);
  }

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: share ? "document.shared" : "document.share_revoked",
    entityType: "document",
    entityId: documentId,
    summary: share ? "Partage client activé" : "Partage client révoqué",
  });

  revalidatePath("/espace-avocat/documents");
  revalidatePath("/espace-client/documents");
  return { ok: true, message: share ? "Document partagé avec le client." : "Partage révoqué." };
}

export async function createDocumentTemplateAction(formData: FormData): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const name = String(formData.get("name") || "").trim();
  const contentTemplate = String(formData.get("content_template") || "").trim();
  if (!name) return { ok: false, message: "Le nom du modèle est requis." };

  const varsRaw = String(formData.get("variables") || "").trim();
  const variables = varsRaw
    ? varsRaw.split(",").map((v) => v.trim()).filter(Boolean)
    : [];

  const { error } = await supabase.from("document_templates").insert({
    name,
    category: String(formData.get("category") || "general").trim(),
    description: String(formData.get("description") || "").trim() || null,
    content_template: contentTemplate || null,
    variables_schema: variables,
    created_by: session.userId,
  });

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-avocat/modeles");
  return { ok: true, message: "Modèle de document créé." };
}

export async function generateDocumentAction(formData: FormData): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const templateId = String(formData.get("template_id") || "").trim() || null;
  const title = String(formData.get("title") || "").trim();
  if (!title) return { ok: false, message: "L'intitulé du document est requis." };

  let rendered = String(formData.get("rendered_content") || "").trim();
  const varsJsonRaw = String(formData.get("input_values") || "{}").trim();
  let inputValues: Record<string, string> = {};
  try {
    inputValues = JSON.parse(varsJsonRaw) as Record<string, string>;
  } catch {
    inputValues = {};
  }

  if (templateId && !rendered) {
    const { data: tpl } = await supabase
      .from("document_templates")
      .select("content_template")
      .eq("id", templateId)
      .maybeSingle();
    rendered = tpl?.content_template ?? "";
  }

  for (const [k, v] of Object.entries(inputValues)) {
    rendered = rendered.replaceAll(`{{${k}}}`, String(v ?? ""));
  }

  const { error } = await supabase.from("document_generations").insert({
    template_id: templateId,
    case_id: String(formData.get("case_id") || "").trim() || null,
    client_id: String(formData.get("client_id") || "").trim() || null,
    title,
    input_values: inputValues,
    rendered_content: rendered,
    status: "under_review",
    created_by: session.userId,
  });

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-avocat/modeles");
  return { ok: true, message: "Document généré et prêt pour relecture avant validation." };
}

export async function validateGenerationAction(generationId: string): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const { error } = await supabase
    .from("document_generations")
    .update({
      status: "validated",
      validated_by: session.userId,
      validated_at: new Date().toISOString(),
    })
    .eq("id", generationId);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/espace-avocat/modeles");
  return { ok: true, message: "Document validé par l'avocat." };
}

/* BLOG ADMIN */
export async function upsertBlogPostAction(formData: FormData): Promise<ActionResult> {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const postId = String(formData.get("post_id") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const body = String(formData.get("body") || "").trim();
  const rawStatus = String(formData.get("status") || "draft");
  const validStatuses: BlogPostStatus[] = ["draft", "scheduled", "published", "unpublished"];
  if (!validStatuses.includes(rawStatus as BlogPostStatus)) {
    return { ok: false, message: "Le statut choisi n'est pas valide." };
  }
  const status = rawStatus as BlogPostStatus;

  if (!title || !excerpt) {
    return { ok: false, message: "Le titre et le résumé sont obligatoires." };
  }

  const coverImageUrl = String(formData.get("cover_image_url") || "").trim() || null;
  if (
    coverImageUrl &&
    !(
      (coverImageUrl.startsWith("/") && !coverImageUrl.startsWith("//")) ||
      /^https?:\/\//i.test(coverImageUrl)
    )
  ) {
    return { ok: false, message: "L'URL de l'image de couverture n'est pas valide." };
  }

  const contentBlocks = body ? [{ type: "html", html: body }] : [];
  const values = {
    title,
    excerpt,
    content_blocks: contentBlocks,
    category_id: String(formData.get("category_id") || "").trim() || null,
    cover_image_url: coverImageUrl,
    cover_image_alt: String(formData.get("cover_image_alt") || "").trim() || null,
    status,
    seo_title: String(formData.get("seo_title") || "").trim() || null,
    seo_description: String(formData.get("seo_description") || "").trim() || null,
  };

  if (postId) {
    const { data: existing, error: existingError } = await supabase
      .from("blog_posts")
      .select("id, status, published_at")
      .eq("id", postId)
      .maybeSingle();
    if (existingError) return { ok: false, message: existingError.message };
    if (!existing) return { ok: false, message: "Cette publication est introuvable." };

    const { error } = await supabase
      .from("blog_posts")
      .update({
        ...values,
        ...(status === "published"
          ? {
              published_at:
                existing.status === "published" && existing.published_at
                  ? existing.published_at
                  : new Date().toISOString(),
            }
          : {}),
      })
      .eq("id", postId);
    if (error) return { ok: false, message: error.message };
  } else {
    const slug =
      title
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `publication-${Date.now()}`;

    const { error } = await supabase.from("blog_posts").insert({
      ...values,
      slug,
      published_at: status === "published" ? new Date().toISOString() : null,
      created_by: session.userId,
    });
    if (error) return { ok: false, message: error.message };
  }

  revalidatePath("/espace-avocat/actualites");
  revalidatePath("/actualites");
  revalidatePath("/");
  return {
    ok: true,
    message: postId ? "Publication mise à jour." : "Article enregistré.",
  };
}

export async function updateBlogPostStatusAction(
  postId: string,
  status: BlogPostStatus
): Promise<ActionResult> {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Base non configurée." };

  const patch: Record<string, unknown> = { status };
  if (status === "published") {
    patch.published_at = new Date().toISOString();
  }

  const { error } = await supabase.from("blog_posts").update(patch).eq("id", postId);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/espace-avocat/actualites");
  revalidatePath("/actualites");
  revalidatePath("/");
  return { ok: true, message: `Statut mis à jour : ${status}.` };
}
