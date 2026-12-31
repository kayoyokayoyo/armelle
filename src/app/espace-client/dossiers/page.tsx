import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import {
  ClientCasesManager,
  type ClientCaseRow,
} from "@/components/private/client/client-cases-manager";

export const metadata = { title: "Mes dossiers" };

export default async function ClientCasesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await requireClient();
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();

  let cases: ClientCaseRow[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("legal_cases")
      .select(
        "id, reference, title, status, client_summary, updated_at, legal_domains(name), legal_case_types(name)"
      )
      .eq("client_id", session.clientId)
      .eq("is_visible_to_client", true)
      .order("updated_at", { ascending: false });
    cases = (data ?? []) as unknown as ClientCaseRow[];
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Suivi" title="Mes dossiers" />
      <ClientCasesManager cases={cases} initialQuery={params.q?.trim() || ""} />
    </div>
  );
}
