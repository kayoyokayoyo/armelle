"use server";

import { revalidatePath } from "next/cache";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { BlogPostStatus } from "@/types/private";
import type { ActionResult } from "@/app/espace-avocat/actions";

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
