import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { TemplatesManager } from "@/components/private/lawyer/templates-manager";

export const metadata = { title: "Modèles & Actes" };

export default async function ModelesPage() {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let templates: Parameters<typeof TemplatesManager>[0]["templates"] = [];
  let generations: Parameters<typeof TemplatesManager>[0]["generations"] = [];
  let cases: Parameters<typeof TemplatesManager>[0]["cases"] = [];

  if (supabase) {
    const [tRes, gRes, cRes] = await Promise.all([
      supabase.from("document_templates").select("id, name, category, content_template, variables_schema").order("created_at", { ascending: false }),
      supabase.from("document_generations").select("id, title, status, created_at, rendered_content").order("created_at", { ascending: false }),
      supabase.from("legal_cases").select("id, reference, title").order("updated_at", { ascending: false }),
    ]);
    templates = tRes.data ?? [];
    generations = gRes.data ?? [];
    cases = cRes.data ?? [];
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Cabinet"
        title="Modèles et génération de documents"
        description="Bibliothèque de modèles, génération assistée, relecture et validation finale par l'avocat avec export PDF."
      />
      <TemplatesManager templates={templates} generations={generations} cases={cases} />
    </div>
  );
}
