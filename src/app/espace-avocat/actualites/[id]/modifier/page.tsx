import { notFound } from "next/navigation";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { BlogPostEditor } from "@/components/private/lawyer/blog-post-editor";
import type { BlogPostStatus } from "@/types/private";

export const metadata = { title: "Modifier une actualité" };

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireLawyer();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const [postResult, categoriesResult] = await Promise.all([
    supabase
      .from("blog_posts")
      .select("id, title, excerpt, content_blocks, category_id, cover_image_url, cover_image_alt, status")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("blog_categories").select("id, name").order("name"),
  ]);
  if (!postResult.data) notFound();

  const post = {
    ...postResult.data,
    status: postResult.data.status as BlogPostStatus,
  };

  return (
    <div>
      <PageHeader
        eyebrow="Actualités"
        title="Modifier la publication"
        description="Les modifications sont conservées sur la publication existante, qu'elle soit publiée ou en brouillon."
      />
      <BlogPostEditor post={post} categories={categoriesResult.data ?? []} />
    </div>
  );
}
