import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { ClientDocumentsPanel } from "@/components/private/client/client-documents-panel";

export const metadata = { title: "Mes documents" };

export default async function ClientDocumentsPage() {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();

  let documents: Parameters<typeof ClientDocumentsPanel>[0]["documents"] = [];
  let cases: Array<{ id: string; reference: string; title: string }> = [];

  if (supabase) {
    const [dRes, cRes] = await Promise.all([
      supabase
        .from("documents")
        .select("id, title, source, review_status, created_at, legal_cases(reference)")
        .order("created_at", { ascending: false }),
      supabase
        .from("legal_cases")
        .select("id, reference, title")
        .eq("client_id", session.clientId)
        .eq("is_visible_to_client", true),
    ]);
    documents = (dRes.data ?? []) as unknown as typeof documents;
    cases = cRes.data ?? [];
  }

  return (
    <div>
      <PageHeader
        title="Mes documents"
        description="Consultez les documents partagés par votre avocat et transmettez vos pièces de manière sécurisée."
      />
      <ClientDocumentsPanel documents={documents} cases={cases} />
    </div>
  );
}
