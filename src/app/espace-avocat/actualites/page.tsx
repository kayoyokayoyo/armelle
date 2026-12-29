import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { BlogAdminManager } from "@/components/private/lawyer/blog-admin-manager";

export const metadata = { title: "Actualités / Blog" };

export default async function BlogAdminPage() {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let posts: Parameters<typeof BlogAdminManager>[0]["posts"] = [];
  let categories: Array<{ id: string; name: string }> = [];

  if (supabase) {
    const [pRes, cRes] = await Promise.all([
      supabase
        .from("blog_posts")
        .select("id, slug, title, status, published_at, created_at, blog_categories(name)")
        .order("created_at", { ascending: false }),
      supabase.from("blog_categories").select("id, name").order("name"),
    ]);
    posts = (pRes.data ?? []) as unknown as typeof posts;
    categories = cRes.data ?? [];
  }

  return (
    <div>
      <PageHeader
        title="Administration des actualités"
        description="Les articles publiés alimentent directement la rubrique publique /actualites sans reconstruire le site."
      />
      <BlogAdminManager posts={posts} categories={categories} />
    </div>
  );
}
