import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { DocumentsManager } from "@/components/private/lawyer/documents-manager";

export const metadata = { title: "Documents" };

export default async function DocumentsPage() {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let documents: Parameters<typeof DocumentsManager>[0]["documents"] = [];
  let clients: Array<{ id: string; display_name: string }> = [];
  let cases: Array<{ id: string; reference: string; title: string }> = [];

  if (supabase) {
    const [dRes, clRes, caRes] = await Promise.all([
      supabase
        .from("documents")
        .select("id, title, category, source, visibility, review_status, client_id, created_at, clients(display_name), legal_cases(reference)")
        .order("created_at", { ascending: false }),
      supabase.from("clients").select("id, display_name").order("display_name"),
      supabase.from("legal_cases").select("id, reference, title").order("updated_at", { ascending: false }),
    ]);
    documents = (dRes.data ?? []) as unknown as typeof documents;
    clients = clRes.data ?? [];
    cases = caRes.data ?? [];
  }

  return (
    <div>
      <PageHeader
        title="Gestion documentaire"
        description="Bibliothèque privée, réception des pièces clients, validation, classement et partage explicite révocable."
      />
      <DocumentsManager documents={documents} clients={clients} cases={cases} />
    </div>
  );
}
