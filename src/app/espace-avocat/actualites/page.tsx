import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/private/ui";
import { BlogAdminManager } from "@/components/private/lawyer/blog-admin-manager";

export const metadata = { title: "Actualités / Blog" };

export default async function BlogAdminPage() {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let posts: Parameters<typeof BlogAdminManager>[0]["posts"] = [];

  if (supabase) {
    const pRes = await supabase
      .from("blog_posts")
      .select("id, slug, title, status, published_at, created_at, blog_categories(name)")
      .order("created_at", { ascending: false });
    posts = (pRes.data ?? []) as unknown as typeof posts;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Publication"
        title="Actualités"
        description="Rédigez, modifiez et publiez les articles affichés sur la rubrique publique."
        actions={
          <Link href="/espace-avocat/actualites/nouveau" className="btn-primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Rédiger un article</span>
          </Link>
        }
      />
      <BlogAdminManager posts={posts} />
    </div>
  );
}
