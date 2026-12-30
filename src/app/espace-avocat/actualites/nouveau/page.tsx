import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { BlogPostEditor } from "@/components/private/lawyer/blog-post-editor";

export const metadata = { title: "Rédiger une actualité" };

export default async function NewBlogPostPage() {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();
  const { data: categories } = supabase
    ? await supabase.from("blog_categories").select("id, name").order("name")
    : { data: [] };

  return (
    <div>
      <PageHeader
        eyebrow="Actualités"
        title="Rédiger une publication"
        description="Préparez un article avec son résumé, son contenu et son image de couverture."
      />
      <BlogPostEditor categories={categories ?? []} />
    </div>
  );
}
